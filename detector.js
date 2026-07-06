const MODEL_PATH = "tfjs/model.json";

const CLASS_NAMES = [
  "cloth_recycle",
  "glass_recycle",
  "hazardous_recycle",
  "incinerable",
  "metal_recycle",
  "organic",
  "paper_recycle",
  "plastic_recycle",
];

const CONFIDENCE_THRESHOLD = 0.45;
const NMS_IOU_THRESHOLD = 0.5;

let model = null;
let modelLoading = false;
let modelLoadCallbacks = [];

async function loadModel() {
  if (model) return model;

  if (modelLoading) {
    return new Promise((resolve) => {
      modelLoadCallbacks.push(resolve);
    });
  }

  modelLoading = true;
  try {
    model = await tf.loadGraphModel(MODEL_PATH);
    console.log("[EcoScan] Model loaded successfully");

    const dummy = tf.zeros([1, 640, 640, 3]);
    const result = await model.executeAsync(dummy);
    const warmResult = Array.isArray(result) ? result : [result];
    warmResult.forEach((t) => t.dispose());
    dummy.dispose();
    console.log("[EcoScan] Model warmed up");

    modelLoadCallbacks.forEach((cb) => cb(model));
    modelLoadCallbacks = [];

    return model;
  } catch (err) {
    console.error("[EcoScan] Failed to load model:", err);
    modelLoading = false;
    throw err;
  }
}

function preprocessImage(imageElement) {
  const targetSize = 640;

  const imgW = imageElement.naturalWidth || imageElement.width;
  const imgH = imageElement.naturalHeight || imageElement.height;

  const scale = Math.min(targetSize / imgW, targetSize / imgH);
  const newW = Math.round(imgW * scale);
  const newH = Math.round(imgH * scale);

  const padX = Math.floor((targetSize - newW) / 2);
  const padY = Math.floor((targetSize - newH) / 2);

  const canvas = document.createElement("canvas");
  canvas.width = targetSize;
  canvas.height = targetSize;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#727272";
  ctx.fillRect(0, 0, targetSize, targetSize);

  ctx.drawImage(imageElement, padX, padY, newW, newH);

  const tensor = tf.browser
    .fromPixels(canvas)
    .toFloat()
    .div(255.0)
    .expandDims(0);

  return {
    tensor,
    padding: { padX, padY, newW, newH },
    scale,
    originalWidth: imgW,
    originalHeight: imgH,
  };
}

function postprocessOutput(outputTensor, preprocInfo) {
  const { padding, scale, originalWidth, originalHeight } = preprocInfo;
  const { padX, padY } = padding;

  const shape = outputTensor.shape;
  console.log("[EcoScan] Raw output shape:", shape);

  const debugData = outputTensor.dataSync().slice(0, 18);
  console.log(
    "[EcoScan] First 18 values:",
    Array.from(debugData).map((v) => v.toFixed(4)),
  );

  let dataArr;
  let numDetections;

  if (shape.length === 3 && shape[0] === 1) {
    const s2 = shape[1];
    const s3 = shape[2];

    if (s3 === 6) {
      numDetections = s2;
      dataArr = outputTensor.dataSync();
    } else if (s2 === 6) {
      numDetections = s3;
      const squeezed = outputTensor.squeeze([0]);
      const transposed = squeezed.transpose();
      dataArr = transposed.dataSync();
      squeezed.dispose();
      transposed.dispose();
    } else {
      numDetections = shape[1];
      dataArr = outputTensor.dataSync();
      console.warn(
        "[EcoScan] Unknown shape format, treating as [1, N, 6]:",
        shape,
      );
    }
  } else if (shape.length === 2 && shape[1] === 6) {
    numDetections = shape[0];
    dataArr = outputTensor.dataSync();
  } else {
    const reshaped = outputTensor.reshape([-1, 6]);
    numDetections = reshaped.shape[0];
    dataArr = reshaped.dataSync();
    reshaped.dispose();
    console.warn("[EcoScan] Unexpected shape, reshaped:", shape);
  }

  const detections = [];

  for (let i = 0; i < numDetections; i++) {
    const baseIdx = i * 6;

    const x1 = dataArr[baseIdx];
    const y1 = dataArr[baseIdx + 1];
    const x2 = dataArr[baseIdx + 2];
    const y2 = dataArr[baseIdx + 3];
    const confidence = dataArr[baseIdx + 4];
    const classId = Math.round(dataArr[baseIdx + 5]);

    if (confidence < CONFIDENCE_THRESHOLD) continue;
    if (classId < 0 || classId >= CLASS_NAMES.length) continue;

    const origX1 = (x1 - padX) / scale;
    const origY1 = (y1 - padY) / scale;
    const origX2 = (x2 - padX) / scale;
    const origY2 = (y2 - padY) / scale;

    const clampX1 = Math.max(0, Math.min(originalWidth, origX1));
    const clampY1 = Math.max(0, Math.min(originalHeight, origY1));
    const clampX2 = Math.max(0, Math.min(originalWidth, origX2));
    const clampY2 = Math.max(0, Math.min(originalHeight, origY2));

    const clsName = CLASS_NAMES[classId];

    detections.push({
      classId,
      className: clsName,
      confidence: confidence,
      x1: clampX1,
      y1: clampY1,
      x2: clampX2,
      y2: clampY2,
      width: clampX2 - clampX1,
      height: clampY2 - clampY1,
    });
  }

  console.log("[EcoScan] Detections found:", detections.length);
  if (detections.length > 0) {
    console.log("[EcoScan] Top detection:", detections[0]);
  }

  // Terapkan NMS untuk menghapus bounding box yang tumpang tindih
  return nonMaxSuppression(detections, NMS_IOU_THRESHOLD);
}

/**
 * Non-Maximum Suppression: hapus box yang overlap berlebihan
 * dengan box ber-confidence lebih tinggi (kelas yang sama).
 */
function nonMaxSuppression(detections, iouThreshold) {
  if (detections.length <= 1) return detections;

  // Urutkan berdasarkan confidence descending
  const sorted = [...detections].sort((a, b) => b.confidence - a.confidence);
  const result = [];

  while (sorted.length > 0) {
    const best = sorted.shift();
    result.push(best);

    // Hapus deteksi lain yang overlap dengan best (kelas SAMA saja)
    for (let i = sorted.length - 1; i >= 0; i--) {
      if (sorted[i].classId !== best.classId) continue;
      const iou = calculateIoU(best, sorted[i]);
      if (iou > iouThreshold) {
        sorted.splice(i, 1);
      }
    }
  }

  return result;
}

function calculateIoU(a, b) {
  const x1 = Math.max(a.x1, b.x1);
  const y1 = Math.max(a.y1, b.y1);
  const x2 = Math.min(a.x2, b.x2);
  const y2 = Math.min(a.y2, b.y2);
  const interWidth = Math.max(0, x2 - x1);
  const interHeight = Math.max(0, y2 - y1);
  const interArea = interWidth * interHeight;

  const areaA = a.width * a.height;
  const areaB = b.width * b.height;
  const unionArea = areaA + areaB - interArea;

  return unionArea > 0 ? interArea / unionArea : 0;
}

async function detect(imageElement) {
  const loadedModel = await loadModel();

  const { tensor, ...preprocInfo } = preprocessImage(imageElement);

  let output;
  try {
    output = await loadedModel.executeAsync(tensor);
  } catch (err) {
    console.error("[EcoScan] Inference error:", err);
    tensor.dispose();
    throw err;
  }

  let outputTensor;
  if (Array.isArray(output)) {
    outputTensor = output[0];
    for (let i = 1; i < output.length; i++) {
      output[i].dispose();
    }
  } else {
    outputTensor = output;
  }

  const detections = postprocessOutput(outputTensor, preprocInfo);

  outputTensor.dispose();
  tensor.dispose();

  detections.sort((a, b) => b.confidence - a.confidence);

  return detections;
}

function drawDetections(canvas, imageElement, detections) {
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const displayW = canvas.width;
  const displayH = canvas.height;

  const origW = imageElement.naturalWidth || imageElement.width;
  const origH = imageElement.naturalHeight || imageElement.height;
  const scaleX = displayW / origW;
  const scaleY = displayH / origH;

  const colors = [
    "#e6194b",
    "#3cb44b",
    "#ffe119",
    "#4363d8",
    "#f58231",
    "#911eb4",
    "#42d4f4",
    "#f032e6",
  ];

  detections.forEach((det) => {
    const x = det.x1 * scaleX;
    const y = det.y1 * scaleY;
    const w = det.width * scaleX;
    const h = det.height * scaleY;
    const color = colors[det.classId % colors.length];

    const tip = getWasteHandling(det.className);
    const label = `${tip.icon} ${tip.title} ${(det.confidence * 100).toFixed(1)}%`;

    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);

    ctx.font = "bold 14px Inter, sans-serif";
    const textMetrics = ctx.measureText(label);
    const textH = 22;
    const textW = textMetrics.width + 10;

    // Gambar label di dalam box jika box cukup besar, atau di atas jika ada ruang
    let labelX = x;
    let labelY = y - textH;

    // Jika label berada di luar canvas (atas), taruh di dalam box
    if (labelY < 0) {
      labelY = y;
    }
    // Jika label berada di luar canvas (bawah/kanan), sesuaikan
    if (labelY + textH > displayH) {
      labelY = y - textH;
    }
    if (labelX + textW > displayW) {
      labelX = displayW - textW;
    }
    if (labelX < 0) labelX = 0;

    ctx.fillStyle = color;
    ctx.fillRect(labelX, labelY, textW, textH);

    ctx.fillStyle = "#fff";
    ctx.fillText(label, labelX + 5, labelY + 15);
  });
}
