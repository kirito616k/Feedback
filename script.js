// 🔴 Replace with your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCVDwL7VSz7qqN_7cdZNGxrY02yP6xUpP8",
  authDomain: "feedback-de.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT_ID"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database().ref("messages");

// ── Palette for avatars ───────────────────────────
const COLORS = [
  "#00E5FF", "#FF4D8D", "#A78BFA", "#34D399",
  "#FBBF24", "#F87171", "#60A5FA", "#FB923C",
  "#4ADE80", "#F472B6"
];

function getColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return COLORS[Math.abs(hash) % COLORS.length];
}

function getInitials(name) {
  return name.trim().split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Send message ──────────────────────────────────
function sendMessage() {
  const name = document.getElementById("name").value.trim();
  const message = document.getElementById("message").value.trim();
  const btn = document.querySelector("button");
  const btnText = document.getElementById("btn-text");

  if (!name || !message) return;

  btn.classList.add("sending");
  if (btnText) btnText.textContent = "Sending…";
  else btn.querySelector("span").textContent = "Sending…";

  db.push({ name, message, ts: Date.now() })
    .then(() => {
      document.getElementById("message").value = "";
      btn.classList.remove("sending");
      if (btnText) btnText.textContent = "Send Message";
      else btn.querySelector("span").textContent = "Send Message";
    });
}

// Allow Enter key to send
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("message").addEventListener("keydown", e => {
    if (e.key === "Enter") sendMessage();
  });
});

// ── Render messages ───────────────────────────────
db.on("value", snapshot => {
  const data = snapshot.val();
  const chat = document.getElementById("chat");
  const count = document.getElementById("msg-count");

  if (!data) {
    chat.innerHTML = `
      <div class="empty-state">
        <div class="icon">💬</div>
        <p>No messages yet — be the first.</p>
      </div>`;
    count.textContent = "0 posts";
    return;
  }

  const keys = Object.keys(data);
  count.textContent = `${keys.length} ${keys.length === 1 ? "post" : "posts"}`;

  let html = "";
  // Newest first
  keys.slice().reverse().forEach(id => {
    const { name, message } = data[id];
    const color = getColor(name);
    const initials = getInitials(name);
    html += `
      <div class="msg" style="--avatar-color:${color}">
        <div class="avatar" style="background:${color};color:#000">${initials}</div>
        <div class="msg-body">
          <div class="sender">${escapeHtml(name)}</div>
          <div class="text">${escapeHtml(message)}</div>
        </div>
      </div>`;
  });

  chat.innerHTML = html;
});
