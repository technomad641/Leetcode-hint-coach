const STORAGE_KEY = "leetcode-hint-coach-v1";
let questions = [];
let state = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
let currentIndex = 0;
let hintIndex = 0;
const $ = (id) => document.getElementById(id);
const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
const statusFor = (i) => state[questions[i].url]?.status || "new";
function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 1800);
}
function solvedCount() {
  return questions.filter((_, i) => statusFor(i) === "solved").length;
}
function renderProgress() {
  const solved = solvedCount();
  $("progressText").textContent = `${solved} / ${questions.length} solved`;
  $("progressBar").style.width =
    `${questions.length ? (solved / questions.length) * 100 : 0}%`;
  $("streakText").textContent = solved ? `${solved} completed` : "Start today";
}
function nextUnsolved() {
  for (let i = 0; i < questions.length; i++)
    if (statusFor(i) !== "solved") return i;
  return 0;
}
function renderProblem() {
  if (!questions.length) return;
  const q = questions[currentIndex];
  $("problemCard").innerHTML =
    `<div class="problem-number">PROBLEM ${currentIndex + 1} OF ${questions.length}</div><h2 class="problem-title">${escapeHtml(q.title)}</h2><div class="meta"><span class="pill">${statusFor(currentIndex).toUpperCase()}</span>${q.date ? `<span class="pill">Started ${escapeHtml(q.date)}</span>` : ""}</div><button class="hint-cta" id="showHints">💡 Get a hint</button>`;
  $("showHints").onclick = openHints;
}
function renderLists() {
  const all = questions
    .map(
      (q, i) =>
        `<button class="item" data-index="${i}"><div class="item-main"><div class="item-title">${escapeHtml(q.title)}</div><div class="item-sub">${q.date ? "Started " + escapeHtml(q.date) + " · " : ""}${statusFor(i)}</div></div><span class="status">${statusFor(i) === "solved" ? "✓" : "›"}</span></button>`,
    )
    .join("");
  $("queueList").innerHTML = all;
  $("reviewList").innerHTML =
    questions
      .map((q, i) => ({ q, i }))
      .filter((x) => statusFor(x.i) === "review")
      .map(
        (x) =>
          `<button class="item" data-index="${x.i}"><div class="item-main"><div class="item-title">${escapeHtml(x.q.title)}</div><div class="item-sub">Review this problem</div></div><span class="status">↻</span></button>`,
      )
      .join("") ||
    '<div class="item"><div class="item-main"><div class="item-title">Nothing to review</div><div class="item-sub">Mark problems for review after your attempt.</div></div></div>';
  document.querySelectorAll(".item").forEach(
    (el) =>
      (el.onclick = () => {
        currentIndex = Number(el.dataset.index);
        activateTab("today");
        renderAll();
      }),
  );
}
function openHints() {
  hintIndex = 0;
  const q = questions[currentIndex];
  $("hintTitle").textContent = q.title;
  $("hints").innerHTML = q.hints
    .map(
      (h, i) =>
        `<div class="hint ${i === 0 ? "" : "locked"}" data-hint="${i}">${i === 0 ? escapeHtml(h) : "Locked — solve a little more before revealing this hint."}</div>`,
    )
    .join("");
  $("nextHint").textContent = "Show next hint";
  $("hintSheet").classList.remove("hidden");
}
function revealHint() {
  const q = questions[currentIndex];
  if (hintIndex >= q.hints.length - 1) {
    $("nextHint").textContent = "All hints revealed";
    return;
  }
  hintIndex++;
  const el = document.querySelector(`[data-hint="${hintIndex}"]`);
  el.classList.remove("locked");
  el.textContent = q.hints[hintIndex];
  if (hintIndex === q.hints.length - 1)
    $("nextHint").textContent = "All hints revealed";
}
function setStatus(status) {
  const q = questions[currentIndex];
  state[q.url] = { status, updatedAt: new Date().toISOString() };
  save();
  if (status === "solved") currentIndex = nextUnsolved();
  renderAll();
  toast(
    status === "solved"
      ? "Marked solved ✓"
      : status === "review"
        ? "Added to review ↻"
        : "Skipped for now",
  );
}
function activateTab(name) {
  document
    .querySelectorAll(".tab")
    .forEach((t) => t.classList.toggle("active", t.dataset.tab === name));
  document
    .querySelectorAll(".panel")
    .forEach((p) => p.classList.toggle("active-panel", p.id === name));
}
function renderAll() {
  renderProgress();
  renderProblem();
  renderLists();
}
function escapeHtml(s) {
  return String(s).replace(
    /[&<>\'"]/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#39;",
        '\"': "&quot;",
      })[c],
  );
}
$("solvedBtn").onclick = () => setStatus("solved");
$("reviewBtn").onclick = () => setStatus("review");
$("skipBtn").onclick = () => {
  currentIndex = (currentIndex + 1) % questions.length;
  renderProblem();
};
$("openProblem").onclick = () =>
  window.open(questions[currentIndex].url, "_blank", "noopener");
$("closeHints").onclick = () => $("hintSheet").classList.add("hidden");
$("nextHint").onclick = revealHint;
$("installHelp").onclick = () =>
  alert(
    "On iPhone: open this site in Safari, tap Share, then Add to Home Screen.",
  );
document
  .querySelectorAll(".tab")
  .forEach((t) => (t.onclick = () => activateTab(t.dataset.tab)));
fetch("questions.json")
  .then((r) => r.json())
  .then((data) => {
    questions = data;
    currentIndex = nextUnsolved();
    renderAll();
    if ("serviceWorker" in navigator)
      navigator.serviceWorker.register("sw.js").catch(() => {});
  })
  .catch(() => toast("Could not load questions"));
