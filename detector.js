/* =============================================
   detector.js - EcoScan Real AI Detection
   Loads YOLO TFJS model and runs inference
   ============================================= */

// Model path (relative to index.html)
const MODEL_PATH = "tfjs/model.json";

// Class names - harus match dengan wasteHandlingTips keys & metadata.yaml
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

// Confidence threshold
const CONFIDENCE_THRESHOLD = 0.35;

let model = null;
let modelLoading = false;
let modelLoadCallbacks = [];

// ==================== MODEL LOADING ====================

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

    // Warm up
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

// ==================== IMAGE PREPROCESSING ====================

function preprocessImage(imageElement) {
  const targetSize = 640;

  const imgW = imageElement.naturalWidth || imageElement.width;
  const imgH = imageElement.naturalHeight || imageElement.height;

  // Scale untuk letterbox (maintain aspect ratio)
  const scale = Math.min(targetSize / imgW, targetSize / imgH);
  const newW = Math.round(imgW * scale);
  const newH = Math.round(imgH * scale);

  const padX = Math.floor((targetSize - newW) / 2);
  const padY = Math.floor((targetSize - newH) / 2);

  const canvas = document.createElement("canvas");
  canvas.width = targetSize;
  canvas.height = targetSize;
  const ctx = canvas.getContext("2d");

  // Gray fill (letterbox)
  ctx.fillStyle = "#727272";
  ctx.fillRect(0, 0, targetSize, targetSize);

  // Draw image centered
  ctx.drawImage(imageElement, padX, padY, newW, newH);

  // Convert to tensor [1, 640, 640, 3], normalized [0, 1]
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

// ==================== POST-PROCESSING ====================

/**
 * Proses output model menjadi array deteksi.
 *
 * Output model Identity:0 adalah ConcatV2 dari [boxes, scores, class_ids].
 * Format per deteksi: [x1, y1, x2, y2, confidence, class_id]
 * Coordinates dalam pixel space (0-640) dari padded image.
 *
 * Shape bisa [1, 300, 6] atau [1, 6, 300].
 */
function postprocessOutput(outputTensor, preprocInfo) {
  const { padding, scale, originalWidth, originalHeight } = preprocInfo;
  const { padX, padY } = padding;

  const shape = outputTensor.shape;
  console.log("[EcoScan] Raw output shape:", shape);

  // --- Debug: print beberapa nilai pertama ---
  const debugData = outputTensor.dataSync().slice(0, 18);
  console.log(
    "[EcoScan] First 18 values:",
    Array.from(debugData).map((v) => v.toFixed(4)),
  );

  // --- Normalisasi shape ke [N, 6] ---
  let dataArr;
  let numDetections;

  if (shape.length === 3 && shape[0] === 1) {
    // Bisa [1, N, 6] atau [1, 6, N]
    const s2 = shape[1]; // N or 6
    const s3 = shape[2]; // 6 or N

    if (s3 === 6) {
      // Shape [1, N, 6] -> [N, 6]
      numDetections = s2;
      dataArr = outputTensor.dataSync();
    } else if (s2 === 6) {
      // Shape [1, 6, N] -> [N, 6] with transpose
      numDetections = s3;
      const squeezed = outputTensor.squeeze([0]); // [6, N]
      const transposed = squeezed.transpose(); // [N, 6]
      dataArr = transposed.dataSync();
      squeezed.dispose();
      transposed.dispose();
    } else {
      // Unknown, treat as [1, N, 6] by reshaping
      numDetections = shape[1];
      dataArr = outputTensor.dataSync();
      console.warn(
        "[EcoScan] Unknown shape format, treating as [1, N, 6]:",
        shape,
      );
    }
  } else if (shape.length === 2 && shape[1] === 6) {
    // [N, 6]
    numDetections = shape[0];
    dataArr = outputTensor.dataSync();
  } else {
    // Fallback: try to reshape to [-1, 6]
    const reshaped = outputTensor.reshape([-1, 6]);
    numDetections = reshaped.shape[0];
    dataArr = reshaped.dataSync();
    reshaped.dispose();
    console.warn("[EcoScan] Unexpected shape, reshaped:", shape);
  }

  const detections = [];

  for (let i = 0; i < numDetections; i++) {
    const baseIdx = i * 6;

    // Format: [x1, y1, x2, y2, confidence, class_id]
    const x1 = dataArr[baseIdx];
    const y1 = dataArr[baseIdx + 1];
    const x2 = dataArr[baseIdx + 2];
    const y2 = dataArr[baseIdx + 3];
    const confidence = dataArr[baseIdx + 4];
    const classId = Math.round(dataArr[baseIdx + 5]);

    // Skip low confidence
    if (confidence < CONFIDENCE_THRESHOLD) continue;
    if (classId < 0 || classId >= CLASS_NAMES.length) continue;

    // Konversi dari padded 640x640 space ke original image coordinates
    const origX1 = (x1 - padX) / scale;
    const origY1 = (y1 - padY) / scale;
    const origX2 = (x2 - padX) / scale;
    const origY2 = (y2 - padY) / scale;

    // Clamp ke image bounds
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

  return detections;
}

// ==================== MAIN DETECTION FUNCTION ====================

async function detect(imageElement) {
  const loadedModel = await loadModel();

  // Preprocess
  const { tensor, ...preprocInfo } = preprocessImage(imageElement);

  let output;
  try {
    // Run inference - executeAsync returns first output (Identity:0)
    output = await loadedModel.executeAsync(tensor);
  } catch (err) {
    console.error("[EcoScan] Inference error:", err);
    tensor.dispose();
    throw err;
  }

  // output bisa berupa tensor tunggal atau array tensor
  let outputTensor;
  if (Array.isArray(output)) {
    outputTensor = output[0];
    for (let i = 1; i < output.length; i++) {
      output[i].dispose();
    }
  } else {
    outputTensor = output;
  }

  // Post-process dengan debug
  const detections = postprocessOutput(outputTensor, preprocInfo);

  // Clean up
  outputTensor.dispose();
  tensor.dispose();

  // Sort by confidence descending
  detections.sort((a, b) => b.confidence - a.confidence);

  return detections;
}

// ==================== DRAW DETECTIONS ON CANVAS ====================

function drawDetections(canvas, imageElement, detections) {
  const ctx = canvas.getContext("2d");

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const displayW = canvas.width;
  const displayH = canvas.height;

  // Scale dari original image size ke display size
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

    // Draw box
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);

    // Draw label background
    ctx.font = "bold 14px Inter, sans-serif";
    const textMetrics = ctx.measureText(label);
    const textH = 22;
    const textW = textMetrics.width + 10;
    ctx.fillStyle = color;
    ctx.fillRect(x, y - textH, textW, textH);

    // Draw label text
    ctx.fillStyle = "#fff";
    ctx.fillText(label, x + 5, y - 6);
  });
}
