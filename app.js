const canvas = document.getElementById("moodCanvas");
const ctx = canvas.getContext("2d");
let currentEmoji = "😊";
let drawing = false;
let positions = JSON.parse(localStorage.getItem("moodMapData")) || [];
let moodCounts = {};
const popSound = document.getElementById("popSound");

// emoji palette
const moodEmojis = [
  { emoji: "😄", quote: "Happiness is contagious — share it!" },
  { emoji: "😢", quote: "Sadness is temporary; growth follows." },
  { emoji: "😡", quote: "Anger motivates change — channel it." },
  { emoji: "😌", quote: "Peace is found in calm acceptance." },
  { emoji: "🤩", quote: "Excitement fuels creativity!" },
  { emoji: "😴", quote: "Rest is productive too." },
  { emoji: "🤔", quote: "Reflection brings clarity." }
];

const emojiPalette = document.getElementById("emojiPalette");
moodEmojis.forEach(m => {
  const btn = document.createElement("button");
  btn.textContent = m.emoji;
  btn.title = m.quote;
  btn.addEventListener("click", () => selectEmoji(m.emoji, m.quote));
  emojiPalette.appendChild(btn);
});

function selectEmoji(emoji, quote) {
  currentEmoji = emoji;
  document.getElementById("quoteText").textContent = quote;
}

// draw emoji
canvas.addEventListener("mousedown", startDraw);
canvas.addEventListener("mousemove", draw);
canvas.addEventListener("mouseup", stopDraw);

function startDraw(e) {
  drawing = true;
  draw(e);
}

function draw(e) {
  if (!drawing) return;
  const x = e.offsetX;
  const y = e.offsetY;
  ctx.font = "28px sans-serif";
  ctx.fillText(currentEmoji, x, y);
  positions.push({ emoji: currentEmoji, x, y });
  popSound.currentTime = 0;
  popSound.play();
  updateStats();
  saveMap();
}

function stopDraw() {
  drawing = false;
  ctx.beginPath();
}

// undo
document.getElementById("undoBtn").addEventListener("click", () => {
  positions.pop();
  redraw();
});

// clear
document.getElementById("clearBtn").addEventListener("click", () => {
  positions = [];
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  updateStats();
  saveMap();
});

// random mood generator
document.getElementById("randomMoodBtn").addEventListener("click", () => {
  for (let i = 0; i < 10; i++) {
    const random = moodEmojis[Math.floor(Math.random() * moodEmojis.length)];
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    ctx.font = "28px sans-serif";
    ctx.fillText(random.emoji, x, y);
    positions.push({ emoji: random.emoji, x, y });
  }
  updateStats();
  saveMap();
});

// stats
function updateStats() {
  const stats = document.getElementById("moodStats");
  stats.innerHTML = "";
  moodCounts = {};
  positions.forEach(p => {
    moodCounts[p.emoji] = (moodCounts[p.emoji] || 0) + 1;
  });
  for (const [emoji, count] of Object.entries(moodCounts)) {
    const div = document.createElement("div");
    div.textContent = `${emoji} ${count}`;
    stats.appendChild(div);
  }
}

// export
document.getElementById("exportBtn").addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "mood-map.png";
  link.href = canvas.toDataURL();
  link.click();
});

// theme toggle
document.getElementById("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("light-mode");
  const btn = document.getElementById("themeToggle");
  btn.textContent = document.body.classList.contains("light-mode") ? "☀️" : "🌙";
});

// save/load
function saveMap() {
  localStorage.setItem("moodMapData", JSON.stringify(positions));
}

function redraw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  positions.forEach(p => {
    ctx.font = "28px sans-serif";
    ctx.fillText(p.emoji, p.x, p.y);
  });
  updateStats();
}

window.addEventListener("load", () => {
  redraw();
});
