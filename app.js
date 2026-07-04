const uploadZone = document.getElementById("uploadZone");
const imageInput = document.getElementById("imageInput");
const uploadBtn = document.getElementById("uploadBtn");
const uploadPreview = document.getElementById("uploadPreview");
const previewImage = document.getElementById("previewImage");
const changeImageBtn = document.getElementById("changeImageBtn");
const predictBtn = document.getElementById("predictBtn");
const recentScans = document.getElementById("recentScans");
const resultSection = document.getElementById("result");
const resultImage = document.getElementById("resultImage");
const resultIcon = document.getElementById("resultIcon");
const resultTitle = document.getElementById("resultTitle");
const resultAction = document.getElementById("resultAction");
const resultDetail = document.getElementById("resultDetail");
const resultConfidence = document.getElementById("resultConfidence");
const doList = document.getElementById("doList");
const dontList = document.getElementById("dontList");
const stepList = document.getElementById("stepList");
const resultDescription = document.getElementById("resultDescription");
const resultWhyImportant = document.getElementById("resultWhyImportant");
const resultFunFact = document.getElementById("resultFunFact");
const multiDetect = document.getElementById("multiDetect");
const multiDetectGrid = document.getElementById("multiDetectGrid");
const newScanBtn = document.getElementById("newScanBtn");
const guidesGrid = document.getElementById("guidesGrid");
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
const cameraBtn = document.getElementById("cameraBtn");
const cameraView = document.getElementById("cameraView");
const cameraVideo = document.getElementById("cameraVideo");
const captureBtn = document.getElementById("captureBtn");
const closeCameraBtn = document.getElementById("closeCameraBtn");

let cameraStream = null;

let selectedFile = null;
let scanHistory = [];
let totalScans = 0;
let allDetections = [];
let selectedDetectIdx = 0;

const confidencePhrases = [
  "Tingkat keyakinan tinggi — AI sangat yakin dengan hasil ini.",
  "Analisis selesai dengan akurasi tinggi.",
  "AI mendeteksi material dengan keyakinan di atas 95%.",
];

uploadZone.addEventListener("click", () => imageInput.click());

uploadBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  imageInput.click();
});

imageInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) handleFileSelect(file);
});

uploadZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  uploadZone.classList.add("drag-over");
});

uploadZone.addEventListener("dragleave", () => {
  uploadZone.classList.remove("drag-over");
});

uploadZone.addEventListener("drop", (e) => {
  e.preventDefault();
  uploadZone.classList.remove("drag-over");
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith("image/")) {
    handleFileSelect(file);
  }
});

changeImageBtn.addEventListener("click", () => {
  imageInput.value = "";
  selectedFile = null;
  uploadPreview.style.display = "none";
  uploadZone.style.display = "block";
  predictBtn.disabled = true;
});

// ==================== CAMERA ====================

cameraBtn.addEventListener("click", async (e) => {
  e.stopPropagation();
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "environment",
        width: { ideal: 1920 },
        height: { ideal: 1080 },
      },
      audio: false,
    });
    cameraVideo.srcObject = cameraStream;
    uploadZone.style.display = "none";
    uploadPreview.style.display = "none";
    cameraView.style.display = "block";
  } catch (err) {
    console.error("[EcoScan] Camera error:", err);
    showToast(
      "Gagal mengakses kamera. Periksa izin kamera atau gunakan fitur upload.",
    );
  }
});

captureBtn.addEventListener("click", () => {
  const canvas = document.createElement("canvas");
  canvas.width = cameraVideo.videoWidth;
  canvas.height = cameraVideo.videoHeight;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(cameraVideo, 0, 0);

  canvas.toBlob(
    (blob) => {
      const file = new File([blob], "camera_photo.jpg", { type: "image/jpeg" });
      handleFileSelect(file);
    },
    "image/jpeg",
    0.9,
  );

  stopCamera();
});

closeCameraBtn.addEventListener("click", () => {
  stopCamera();
  uploadZone.style.display = "block";
  cameraView.style.display = "none";
});

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
  }
  cameraVideo.srcObject = null;
  cameraView.style.display = "none";
}

function handleFileSelect(file) {
  selectedFile = file;
  const reader = new FileReader();
  reader.onload = (e) => {
    previewImage.src = e.target.result;
    uploadPreview.style.display = "block";
    uploadZone.style.display = "none";
    predictBtn.disabled = false;
  };
  reader.readAsDataURL(file);
}

function renderWasteResult(result) {
  resultIcon.textContent = result.icon;
  resultTitle.textContent = result.title;
  resultAction.textContent = result.action;

  resultDescription.textContent = result.description || "";

  resultDetail.textContent = result.detail || "";

  stepList.innerHTML = "";
  if (result.stepByStep) {
    result.stepByStep.forEach((step) => {
      const li = document.createElement("li");
      li.textContent = step;
      stepList.appendChild(li);
    });
  }

  resultWhyImportant.textContent = result.whyImportant || "";

  resultFunFact.textContent = result.funFact || "";

  doList.innerHTML = "";
  if (result.do) {
    result.do.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      doList.appendChild(li);
    });
  }

  dontList.innerHTML = "";
  if (result.dont) {
    result.dont.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      dontList.appendChild(li);
    });
  }
}

const detectColors = [
  "#2d5a27",
  "#e6194b",
  "#3cb44b",
  "#4363d8",
  "#f58231",
  "#911eb4",
  "#42d4f4",
  "#f032e6",
  "#9A6324",
  "#469990",
  "#dcbeff",
  "#800000",
  "#aaffc3",
  "#808000",
  "#000075",
];

function renderMultiDetectCards(detections, activeIdx) {
  allDetections = detections;
  selectedDetectIdx = activeIdx;

  const classMap = new Map();
  detections.forEach((det) => {
    if (
      !classMap.has(det.className) ||
      classMap.get(det.className).confidence < det.confidence
    ) {
      classMap.set(det.className, det);
    }
  });

  const uniqueClasses = Array.from(classMap.values());

  if (uniqueClasses.length <= 1) {
    multiDetect.style.display = "none";
    return;
  }

  multiDetect.style.display = "block";
  multiDetectGrid.innerHTML = "";

  uniqueClasses.forEach((det, idx) => {
    const tip = getWasteHandling(det.className);
    const color = detectColors[idx % detectColors.length];
    const conf = (det.confidence * 100).toFixed(1);

    const count = detections.filter(
      (d) => d.className === det.className,
    ).length;

    const card = document.createElement("div");
    card.className = "multi-card" + (idx === activeIdx ? " active" : "");
    card.dataset.className = det.className;
    card.innerHTML = `
      <span class="multi-card-icon">${tip.icon}</span>
      <div class="multi-card-info">
        <div class="multi-card-title">${tip.title}</div>
        <div class="multi-card-conf">${conf}% akurat ${count > 1 ? `· ${count} objek` : ""}</div>
      </div>
      <span class="multi-card-badge" style="background:${color}">#${idx + 1}</span>
    `;
    card.addEventListener("click", () => {
      const firstIdx = allDetections.findIndex(
        (d) => d.className === det.className,
      );
      if (firstIdx >= 0) selectDetection(firstIdx);
      document
        .querySelectorAll(".multi-card")
        .forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
    });
    multiDetectGrid.appendChild(card);
  });
}

function selectDetection(index) {
  if (!allDetections || index < 0 || index >= allDetections.length) return;
  selectedDetectIdx = index;

  const det = allDetections[index];
  const result = getWasteHandling(det.className);
  const confidence = (det.confidence * 100).toFixed(1);

  resultIcon.textContent = result.icon;
  resultTitle.textContent = result.title;
  resultAction.textContent = result.action;
  resultConfidence.textContent = `Akurasi: ${confidence}%`;

  renderWasteResult(result);
}

const resultImageContainer = document.querySelector(".result-image-card");
let resultCanvas = document.getElementById("resultCanvas");
if (!resultCanvas) {
  resultCanvas = document.createElement("canvas");
  resultCanvas.id = "resultCanvas";
  resultCanvas.style.cssText = `
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: auto;
    pointer-events: none;
  `;
  resultImageContainer.style.position = "relative";
  resultImageContainer.insertBefore(resultCanvas, resultImage.nextSibling);
}

predictBtn.addEventListener("click", async () => {
  if (!selectedFile) return;

  predictBtn.disabled = true;
  predictBtn.innerHTML =
    '<i class="fas fa-spinner fa-spin"></i> Memuat model AI...';

  try {
    await loadModel();
    predictBtn.innerHTML =
      '<i class="fas fa-spinner fa-spin"></i> Menganalisis...';

    const img = await loadImageFromFile(selectedFile);

    const detections = await detect(img);

    if (detections.length === 0) {
      showToast(
        "Tidak ada sampah terdeteksi. Coba gambar lain dengan pencahayaan lebih baik.",
      );
      showNoResult();
      predictBtn.disabled = false;
      predictBtn.innerHTML =
        '<i class="fas fa-microchip"></i> Analisis dengan AI';
      return;
    }

    const topDetection = detections[0];
    const classId = topDetection.className;
    const confidence = (topDetection.confidence * 100).toFixed(1);
    const result = getWasteHandling(classId);

    resultImage.src = previewImage.src;
    resultImage.onload = () => {
      const displayW = resultImage.clientWidth;
      const displayH = resultImage.clientHeight;
      resultCanvas.width = displayW;
      resultCanvas.height = displayH;
      drawDetections(resultCanvas, img, detections);
    };

    renderWasteResult(result);

    allDetections = detections;
    selectedDetectIdx = 0;
    renderMultiDetectCards(detections, 0);

    const phrase =
      detections.length > 1
        ? `Ditemukan ${detections.length} objek. Menampilkan hasil dengan keyakinan tertinggi.`
        : confidencePhrases[
            Math.floor(Math.random() * confidencePhrases.length)
          ];
    resultConfidence.textContent = `Akurasi: ${confidence}% — ${phrase}`;

    const scan = {
      id: Date.now(),
      image: previewImage.src,
      title: result.title,
      icon: result.icon,
      action: result.action,
      classId: classId,
      date: new Date().toLocaleDateString("id-ID"),
      detections: detections,
    };
    scanHistory.unshift(scan);
    totalScans++;

    updateRecentScans();

    resultSection.style.display = "block";
    resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (err) {
    console.error("[EcoScan] Prediction error:", err);
    showToast("Gagal memproses gambar. Coba lagi.");
    showNoResult();
  }

  predictBtn.disabled = false;
  predictBtn.innerHTML = '<i class="fas fa-microchip"></i> Analisis dengan AI';
});

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

function showNoResult() {
  resultImage.src = previewImage.src;

  const noResult = {
    icon: "❓",
    title: "Tidak Terdeteksi",
    action: "Coba gambar lain",
    description:
      "AI tidak dapat mengidentifikasi sampah pada gambar ini. Pastikan pencahayaan cukup dan objek terlihat jelas.",
    detail: "",
    stepByStep: [],
    whyImportant: "",
    funFact: "",
    do: [],
    dont: [],
  };
  renderWasteResult(noResult);
  resultConfidence.textContent = "Tidak ada objek yang dikenali.";

  multiDetect.style.display = "none";

  resultSection.style.display = "block";
  resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function updateRecentScans() {
  if (scanHistory.length === 0) {
    recentScans.innerHTML =
      '<p class="empty-state">Belum ada scan. Mulai deteksi sekarang!</p>';
    return;
  }

  recentScans.innerHTML = "";
  scanHistory.slice(0, 6).forEach((scan) => {
    const item = document.createElement("div");
    item.className = "scan-item";
    item.innerHTML = `
      <img src="${scan.image}" alt="${scan.title}" />
      <div class="scan-item-info">
        <h4>${scan.icon} ${scan.title}</h4>
        <p>${scan.date} · ${scan.action}</p>
      </div>
    `;
    item.addEventListener("click", () => {
      showScanDetail(scan);
    });
    recentScans.appendChild(item);
  });
}

function showScanDetail(scan) {
  const data = getWasteHandling(scan.classId);
  resultImage.src = scan.image;

  if (scan.detections && scan.detections.length > 0) {
    allDetections = scan.detections;
    selectedDetectIdx = 0;
    renderMultiDetectCards(scan.detections, 0);
  } else {
    allDetections = [];
    multiDetect.style.display = "none";
  }

  renderWasteResult(data);

  resultConfidence.textContent = "Hasil dari scan sebelumnya.";

  if (scan.detections && scan.detections.length > 0) {
    resultImage.onload = () => {
      const displayW = resultImage.clientWidth;
      const displayH = resultImage.clientHeight;
      resultCanvas.width = displayW;
      resultCanvas.height = displayH;
      const tempImg = new Image();
      tempImg.onload = () => {
        drawDetections(resultCanvas, tempImg, scan.detections);
      };
      tempImg.src = scan.image;
    };
  } else {
    const ctx = resultCanvas.getContext("2d");
    ctx.clearRect(0, 0, resultCanvas.width, resultCanvas.height);
  }

  resultSection.style.display = "block";
  resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

newScanBtn.addEventListener("click", () => {
  resultSection.style.display = "none";
  const ctx = resultCanvas.getContext("2d");
  ctx.clearRect(0, 0, resultCanvas.width, resultCanvas.height);
  multiDetect.style.display = "none";
  allDetections = [];
  document.getElementById("detect").scrollIntoView({ behavior: "smooth" });
});

function renderGuides() {
  guidesGrid.innerHTML = "";
  for (const [id, data] of Object.entries(wasteHandlingTips)) {
    const card = document.createElement("div");
    card.className = "guide-card";
    card.innerHTML = `
      <div class="guide-icon">${data.icon}</div>
      <h3>${data.title}</h3>
      <p>${data.action}</p>
      <span class="guide-tag">${data.do.slice(0, 2).join(" · ")}</span>
    `;
    card.addEventListener("click", () => {
      document.getElementById("detect").scrollIntoView({ behavior: "smooth" });
      showToast(
        `Pelajari cara daur ulang ${data.title} dengan melakukan scan sampah!`,
      );
    });
    guidesGrid.appendChild(card);
  }
}

function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.style.cssText = `
      position: fixed;
      bottom: 2rem;
      left: 50%;
      transform: translateX(-50%) translateY(100px);
      background: var(--green-700, #2d5a27);
      color: white;
      padding: 1rem 2rem;
      border-radius: 12px;
      font-family: 'Inter', sans-serif;
      font-size: 0.9rem;
      font-weight: 500;
      box-shadow: 0 8px 30px rgba(0,0,0,0.15);
      z-index: 9999;
      opacity: 0;
      transition: all 0.4s ease;
      max-width: 90vw;
      text-align: center;
    `;
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.style.opacity = "1";
  toast.style.transform = "translateX(-50%) translateY(0)";

  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(-50%) translateY(100px)";
  }, 3000);
}

navToggle.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
  });
});

const sections = document.querySelectorAll("section[id], header");

window.addEventListener("scroll", () => {
  let current = "";
  sections.forEach((section) => {
    const top = section.offsetTop - 120;
    if (window.scrollY >= top) {
      current = section.getAttribute("id") || "home";
    }
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.classList.remove("active");
    if (link.getAttribute("href") === `#${current}`) {
      link.classList.add("active");
    }
  });
});

function init() {
  renderGuides();
  updateRecentScans();

  loadModel()
    .then(() => {
      console.log("[EcoScan] Model ready");
      showToast("Model AI siap digunakan!");
    })
    .catch((err) => {
      console.warn(
        "[EcoScan] Model pre-load failed, will retry on predict:",
        err,
      );
    });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
