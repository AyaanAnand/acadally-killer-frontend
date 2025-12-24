const video = document.getElementById("video");
const snapshot = document.getElementById("snapshot");

const shareBtn = document.getElementById("shareBtn");
const captureBtn = document.getElementById("captureBtn");
const sendBtn = document.getElementById("sendBtn");

const statusText = document.getElementById("status");
const loader = document.getElementById("loader");
const themeToggle = document.getElementById("themeToggle");

const answerBox = document.getElementById("answerBox");
const answerText = document.getElementById("answerText");

const canvas = document.createElement("canvas");

let capturedImage = null;
let streamStarted = false;

/* SHARE SCREEN */
shareBtn.onclick = async () => {
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    video.srcObject = stream;
    video.play();
    streamStarted = true;
    statusText.textContent = "Screen shared successfully.";
  } catch {
    statusText.textContent = "Screen sharing denied.";
  }
};

/* CAPTURE */
captureBtn.onclick = () => {
  if (!streamStarted) {
    statusText.textContent = "Please share screen first.";
    return;
  }

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d").drawImage(video, 0, 0);

  capturedImage = canvas.toDataURL("image/png");
  snapshot.src = capturedImage;

  statusText.textContent = "Screenshot captured. Ready to send.";
};

/* SEND TO AI */
sendBtn.onclick = async () => {
  if (!capturedImage) {
    statusText.textContent = "Capture screenshot before sending.";
    return;
  }

  loader.classList.remove("hidden");
  answerBox.classList.add("hidden");
  statusText.textContent = "Solving with AI…";

  try {
    const res = await fetch("https://acadally-killer-backend.onrender.com/solve", {

      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: capturedImage })
    });

    const data = await res.json();

    if (data.success) {
      answerText.textContent = data.answer;
      answerBox.classList.remove("hidden");
      statusText.textContent = "✅ Answer received.";
    } else {
      statusText.textContent = "❌ AI failed to answer.";
    }

  } catch {
    statusText.textContent = "Backend not reachable.";
  }

  loader.classList.add("hidden");
};

/* THEME TOGGLE */
themeToggle.onclick = () => {
  const body = document.body;
  const isDark = body.getAttribute("data-theme") === "dark";
  body.setAttribute("data-theme", isDark ? "light" : "dark");
  themeToggle.textContent = isDark ? "☀️" : "🌙";
};
