const messages = {
  general:
    "مع إشراقة أعياد الميلاد واقتراب العام الجديد، أبعث إليكم أصدق التهاني وأجمل الأمنيات. أتمنى أن يحمل لكم هذا الموسم الدفء والسلام، وأن يكون العام القادم مليئاً بالخير والنجاحات التي تسرّ قلوبكم.",
  friends:
    "إلى أصدقائي الأعزاء ورفاق الدرب الجميل، وجودكم في حياتي هو أجمل هدية في كل عام. كل عام وأنتم بخير بمناسبة الكريسماس، أتمنى لنا المزيد من الذكريات السعيدة والضحكات التي لا تنتهي وعاماً يحقق فيه كلٌّ منكم أمانيه.",
  students:
    "إلى طلابي المتميزين ومصدر فخري الدائم، بمناسبة الكريسماس والعام الجديد أتمنى لكم مستقبلاً مشرقاً يليق بطموحكم واجتهادكم. واصلوا السعي والشغف بالعلم، فأنتم صناع الغد الأجمل. كل عام وأنتم متألقون وناجحون!"
};

const categoryLabels = { friends: "🎄 أصدقاء", students: "🎓 طلاب", general: "✨ عام" };
const catToCode = { general: "g", friends: "f", students: "s" };
const codeToCat = { g: "general", f: "friends", s: "students" };

let currentCategory = "general";
let generatedLinks = JSON.parse(localStorage.getItem("xmas_generated_links") || "[]");

const envelopeScreen = document.getElementById("envelope-screen");
const greetingCard = document.getElementById("greeting-card");
const openEnvelopeBtn = document.getElementById("open-envelope-btn");
const envelopeRecipient = document.getElementById("envelope-recipient");
const recipientDisplay = document.getElementById("recipient-display");
const senderDisplay = document.getElementById("sender-display");
const greetingMessage = document.getElementById("greeting-message");
const categoryTabs = document.getElementById("category-tabs");
const creatorTools = document.getElementById("creator-tools");
const tabButtons = document.querySelectorAll(".tab-btn");
const ornaments = document.querySelectorAll(".ornament");
const wishResult = document.getElementById("wish-result");

// ==========================================
// 1. الموسيقى والأصوات التفاعلية
// ==========================================
let audioCtx = null;
let isMusicPlaying = false;
let musicTimer = null;
let noteIndex = 0;

const christmasMelody = [
  { f: 261.63, d: 0.35 }, { f: 349.23, d: 0.35 }, { f: 349.23, d: 0.18 }, { f: 392.00, d: 0.18 },
  { f: 349.23, d: 0.18 }, { f: 329.63, d: 0.18 }, { f: 293.66, d: 0.35 }, { f: 293.66, d: 0.35 },
  { f: 293.66, d: 0.35 }, { f: 392.00, d: 0.35 }, { f: 392.00, d: 0.18 }, { f: 440.00, d: 0.18 },
  { f: 392.00, d: 0.18 }, { f: 349.23, d: 0.18 }, { f: 329.63, d: 0.35 }, { f: 261.63, d: 0.35 },
  { f: 261.63, d: 0.35 }, { f: 440.00, d: 0.35 }, { f: 440.00, d: 0.18 }, { f: 493.88, d: 0.18 },
  { f: 440.00, d: 0.18 }, { f: 392.00, d: 0.18 }, { f: 349.23, d: 0.35 }, { f: 293.66, d: 0.35 },
  { f: 261.63, d: 0.18 }, { f: 261.63, d: 0.18 }, { f: 293.66, d: 0.35 }, { f: 392.00, d: 0.35 },
  { f: 329.63, d: 0.35 }, { f: 349.23, d: 0.7 },
  { f: 329.63, d: 0.25 }, { f: 329.63, d: 0.25 }, { f: 329.63, d: 0.5 },
  { f: 329.63, d: 0.25 }, { f: 329.63, d: 0.25 }, { f: 329.63, d: 0.5 },
  { f: 329.63, d: 0.25 }, { f: 392.00, d: 0.25 }, { f: 261.63, d: 0.35 }, { f: 293.66, d: 0.18 },
  { f: 329.63, d: 0.85 }
];

function ensureAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function playMusicBoxNote(freq, duration) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc1.type = "sine";
  osc2.type = "triangle";
  osc1.frequency.setValueAtTime(freq, now);
  osc2.frequency.setValueAtTime(freq * 2, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + duration + 0.35);
  osc1.connect(gain); osc2.connect(gain); gain.connect(audioCtx.destination);
  osc1.start(now); osc2.start(now);
  osc1.stop(now + duration + 0.36); osc2.stop(now + duration + 0.36);
}

function startChristmasMusic() {
  ensureAudio();
  if (isMusicPlaying) return;
  isMusicPlaying = true;
  document.getElementById("music-toggle").textContent = "🎶";
  function scheduleNext() {
    if (!isMusicPlaying) return;
    const item = christmasMelody[noteIndex];
    playMusicBoxNote(item.f, item.d);
    noteIndex = (noteIndex + 1) % christmasMelody.length;
    musicTimer = setTimeout(scheduleNext, item.d * 1050);
  }
  scheduleNext();
}

function stopChristmasMusic() {
  isMusicPlaying = false;
  clearTimeout(musicTimer);
  document.getElementById("music-toggle").textContent = "🔇";
}

document.getElementById("music-toggle").addEventListener("click", () => {
  isMusicPlaying ? stopChristmasMusic() : startChristmasMusic();
});

function playMagicOpenSound() {
  ensureAudio();
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
    setTimeout(() => playMusicBoxNote(f, 0.45), idx * 80);
  });
}

function playOrnamentBell(freq) {
  ensureAudio();
  playMusicBoxNote(freq, 0.5);
  setTimeout(() => playMusicBoxNote(freq * 1.5, 0.4), 90);
}

function playFireworkSound() {
  ensureAudio();
  const now = audioCtx.currentTime;
  const bufferSize = audioCtx.sampleRate * 0.25;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.06));
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = "bandpass"; filter.frequency.value = 900;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.15, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
  noise.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
  noise.start(now);
}

// ==========================================
// 2. التشفير والروابط القصيرة
// ==========================================
function encodePayload(obj) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(obj))));
}

function decodePayload(str) {
  try {
    return JSON.parse(decodeURIComponent(escape(atob(str))));
  } catch (e) {
    return null;
  }
}

function initPageMode() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("c");
  const name = params.get("n");
  const giftCode = params.get("g");
  const legacyTo = params.get("to");

  if (code || name || giftCode || legacyTo) {
    let data = null;
    if (giftCode) {
      data = decodePayload(giftCode);
    } else if (code || name) {
      data = {
        to: name || "",
        from: params.get("s") || localStorage.getItem("xmas_sender_name") || "",
        cat: codeToCat[code] || "general",
        note: ""
      };
    } else {
      data = {
        to: legacyTo || "",
        from: params.get("from") || "",
        cat: params.get("cat") || "general",
        note: ""
      };
    }

    if (data) {
      if (creatorTools) creatorTools.remove();
      if (categoryTabs) categoryTabs.remove();
      if (data.to) {
        envelopeRecipient.textContent = `إلى: ${data.to}`;
        recipientDisplay.textContent = `${data.to} ✨`;
      }
      if (data.from) senderDisplay.textContent = data.from;
      if (data.cat && messages[data.cat]) currentCategory = data.cat;

      let finalMessage = messages[currentCategory];
      if (data.note && data.note.trim() !== "") {
        finalMessage += `\n\n💌 رسالة خاصة لك:\n"${data.note.trim()}"`;
      }
      greetingMessage.textContent = finalMessage;
      return;
    }
  }

  const savedSender = localStorage.getItem("xmas_sender_name");
  if (savedSender) {
    document.getElementById("input-sender").value = savedSender;
    senderDisplay.textContent = savedSender;
  }
  updatePreviewUI();
  renderLinksList();
}

function updatePreviewUI() {
  greetingMessage.textContent = messages[currentCategory];
  tabButtons.forEach((btn) => btn.classList.toggle("active", btn.dataset.category === currentCategory));
}

openEnvelopeBtn.addEventListener("click", () => {
  envelopeScreen.classList.add("hidden");
  greetingCard.classList.remove("hidden");
  playMagicOpenSound();
  setTimeout(() => startChristmasMusic(), 550);
  launchFireworksShow(4);
});

openEnvelopeBtn.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    openEnvelopeBtn.click();
  }
});

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentCategory = btn.dataset.category;
    playMusicBoxNote(659.25, 0.2);
    updatePreviewUI();
  });
});

ornaments.forEach((item) => {
  item.addEventListener("click", () => {
    const freq = parseFloat(item.dataset.note) || 659.25;
    const color = item.dataset.color || "#facc15";
    playOrnamentBell(freq);
    wishResult.textContent = item.dataset.wish;
    const rect = item.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, isSmallScreen ? 26 : 42, color);
  });
});

document.getElementById("fireworks-btn").addEventListener("click", () => launchFireworksShow(3));
document.getElementById("celebrate-more-btn").addEventListener("click", () => launchFireworksShow(4));

// ==========================================
// 3. إدارة الروابط المتعددة
// ==========================================
document.getElementById("preview-btn")?.addEventListener("click", () => {
  const to = document.getElementById("input-recipient").value.trim();
  const from = document.getElementById("input-sender").value.trim();
  const cat = document.getElementById("input-category").value;
  const note = document.getElementById("input-custom-note").value.trim();

  currentCategory = cat;
  updatePreviewUI();
  recipientDisplay.textContent = to ? `${to} ✨` : "أهلاً بكِ / بكَ";
  senderDisplay.textContent = from || "مع أطيب الأمنيات ❤️";

  let text = messages[cat];
  if (note) text += `\n\n💌 رسالة خاصة لك:\n"${note}"`;
  greetingMessage.textContent = text;
  playMusicBoxNote(783.99, 0.25);
  showToast("تم تحديث المعاينة أعلاه 👁️");
});

document.getElementById("add-recipient-btn")?.addEventListener("click", () => {
  const toInput = document.getElementById("input-recipient");
  const senderInput = document.getElementById("input-sender");
  const catSelect = document.getElementById("input-category");
  const noteInput = document.getElementById("input-custom-note");

  const to = toInput.value.trim();
  const from = senderInput.value.trim();
  const cat = catSelect.value;
  const note = noteInput.value.trim();

  if (!to) {
    showToast("⚠️ يرجى كتابة اسم المستلم أولاً!", "#f87171");
    toInput.focus();
    return;
  }

  if (from) localStorage.setItem("xmas_sender_name", from);

  const baseUrl = window.location.href.split("?")[0];
  const cCode = catToCode[cat] || "g";
  const shareUrl = note
    ? `${baseUrl}?g=${encodeURIComponent(encodePayload({ to, from, cat, note }))}`
    : `${baseUrl}?c=${cCode}&n=${encodeURIComponent(to)}`;

  generatedLinks.unshift({ id: Date.now(), to, cat, note, url: shareUrl });
  localStorage.setItem("xmas_generated_links", JSON.stringify(generatedLinks));
  renderLinksList();
  playMusicBoxNote(880, 0.3);

  navigator.clipboard?.writeText(shareUrl).then(() => {
    showToast(`✅ تم توليد ونسخ رابط (${to})!`);
  }).catch(() => {
    showToast(`✅ تم توليد رابط (${to}) في القائمة أدناه.`);
  });

  toInput.value = "";
  noteInput.value = "";
  toInput.focus();
});

function renderLinksList() {
  const container = document.getElementById("links-list-container");
  const listEl = document.getElementById("links-list");
  const countEl = document.getElementById("links-count");
  if (!container || !listEl) return;

  if (generatedLinks.length === 0) {
    container.classList.add("hidden");
    return;
  }

  container.classList.remove("hidden");
  countEl.textContent = generatedLinks.length;
  listEl.innerHTML = "";

  generatedLinks.forEach((item) => {
    const row = document.createElement("div");
    row.className = "link-item";
    row.innerHTML = `
      <div class="link-info">
        <strong>${escapeHtml(item.to)} <small>(${categoryLabels[item.cat] || ""})</small></strong>
        <span>${item.note ? "💌 " + escapeHtml(item.note) : item.url}</span>
      </div>
      <div class="link-actions">
        <button class="copy-one-btn" data-url="${item.url}" data-name="${escapeHtml(item.to)}">📋 نسخ</button>
        <button class="delete-one-btn" data-id="${item.id}" title="حذف">🗑️</button>
      </div>
    `;
    listEl.appendChild(row);
  });

  listEl.querySelectorAll(".copy-one-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigator.clipboard?.writeText(btn.dataset.url).then(() => {
        playMusicBoxNote(659.25, 0.2);
        showToast(`📋 تم نسخ رابط: ${btn.dataset.name}`);
      });
    });
  });

  listEl.querySelectorAll(".delete-one-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      generatedLinks = generatedLinks.filter((x) => x.id !== id);
      localStorage.setItem("xmas_generated_links", JSON.stringify(generatedLinks));
      renderLinksList();
    });
  });
}

document.getElementById("copy-all-btn")?.addEventListener("click", () => {
  if (generatedLinks.length === 0) return;
  const allText = generatedLinks.map((item) => `🎄 معايدة خاصة إلى (${item.to}):\n${item.url}`).join("\n\n");
  navigator.clipboard?.writeText(allText).then(() => showToast("📑 تم نسخ جميع الروابط دفعة واحدة!"));
});

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

function showToast(msg, color = "#4ade80") {
  const toast = document.getElementById("status-toast");
  if (!toast) return;
  toast.style.color = color;
  toast.textContent = msg;
  setTimeout(() => { toast.textContent = ""; }, 4000);
}

const themeToggle = document.getElementById("theme-toggle");
themeToggle.addEventListener("click", () => {
  const html = document.documentElement;
  const isDark = html.getAttribute("data-theme") === "dark";
  html.setAttribute("data-theme", isDark ? "light" : "dark");
  themeToggle.textContent = isDark ? "🌙" : "☀️";
  playMusicBoxNote(587.33, 0.2);
});

// ==========================================
// 4. المؤثرات البصرية المتجاوبة مع DPI وحجم الشاشة
// ==========================================
const canvas = document.getElementById("fx-canvas");
const ctx = canvas.getContext("2d");
let snowflakes = [];
let particles = [];
let isSmallScreen = window.innerWidth < 600;
const xmasColors = ["#ff3b3b", "#facc15", "#22c55e", "#ffffff", "#38bdf8"];

function buildSnowflakes() {
  const count = window.innerWidth < 480 ? 45 : window.innerWidth < 1024 ? 75 : 115;
  snowflakes = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 3.2 + 1.1,
    speedY: Math.random() * 1.2 + 0.35,
    speedX: Math.random() * 0.65 - 0.32,
    alpha: Math.random() * 0.6 + 0.28
  }));
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  isSmallScreen = w < 600;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  buildSnowflakes();
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("orientationchange", () => setTimeout(resizeCanvas, 200));
resizeCanvas();

function spawnBurst(x, y, count = 45, fixedColor = null) {
  const maxParticles = isSmallScreen ? 180 : 360;
  for (let i = 0; i < count && particles.length < maxParticles; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * (isSmallScreen ? 4.5 : 6.2) + 1.8;
    particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      size: Math.random() * 3.8 + 1.8,
      color: fixedColor || xmasColors[Math.floor(Math.random() * xmasColors.length)],
      alpha: 1, decay: Math.random() * 0.02 + 0.012, gravity: 0.08
    });
  }
}

function launchFireworksShow(bursts = 3) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  for (let i = 0; i < bursts; i++) {
    setTimeout(() => {
      spawnBurst(w * (0.18 + Math.random() * 0.64), h * (0.15 + Math.random() * 0.42), isSmallScreen ? 32 : 55);
      playFireworkSound();
    }, i * 320);
  }
}

let lastTrailTime = 0;
function addMagicTrail(x, y) {
  const now = performance.now();
  if (now - lastTrailTime < 28) return;
  lastTrailTime = now;
  const stepCount = isSmallScreen ? 1 : 2;
  for (let i = 0; i < stepCount; i++) {
    particles.push({
      x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 1.4, vy: (Math.random() - 0.5) * 1.4 - 0.45,
      size: Math.random() * 3 + 1.4, color: xmasColors[Math.floor(Math.random() * 3)],
      alpha: 1, decay: 0.032, gravity: 0.02
    });
  }
}

window.addEventListener("mousemove", (e) => addMagicTrail(e.clientX, e.clientY), { passive: true });
window.addEventListener("touchmove", (e) => {
  if (e.touches[0]) addMagicTrail(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: true });

function animateFX() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx.clearRect(0, 0, w, h);

  snowflakes.forEach((s) => {
    ctx.save(); ctx.globalAlpha = s.alpha; ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    s.y += s.speedY; s.x += s.speedX;
    if (s.y > h) { s.y = -5; s.x = Math.random() * w; }
    if (s.x > w) s.x = 0;
    if (s.x < 0) s.x = w;
  });

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    ctx.save(); ctx.globalAlpha = p.alpha; ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    p.x += p.vx; p.y += p.vy; p.vy += p.gravity; p.alpha -= p.decay;
    if (p.alpha <= 0) particles.splice(i, 1);
  }
  requestAnimationFrame(animateFX);
}

initPageMode();
animateFX();