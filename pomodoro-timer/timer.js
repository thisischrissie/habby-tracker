// Basic Pomodoro timer (25/5) using plain JavaScript.

const WORK_MINUTES = 25;
const BREAK_MINUTES = 5;
const LONG_BREAK_MINUTES = 15;

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const nextBtn = document.getElementById("nextBtn");
const pomodoroTab = document.getElementById("pomodoroTab");
const shortBreakTab = document.getElementById("shortBreakTab");
const longBreakTab = document.getElementById("longBreakTab");

const modeLabel = document.getElementById("modeLabel");
const timerDisplay = document.getElementById("timerDisplay");
const appRoot = document.getElementById("appRoot");

const requiredElements = [
  startBtn,
  pauseBtn,
  resetBtn,
  nextBtn,
  pomodoroTab,
  shortBreakTab,
  longBreakTab,
  modeLabel,
  timerDisplay,
  appRoot,
];

if (requiredElements.some((el) => !el)) {
  // Avoid crashing the whole script when stale HTML/CSS is served.
  // Helps surface mismatch issues during local development.
  console.error("Pomodoro init failed: missing required DOM elements.");
} else {

let mode = "work"; // "work" or "break"
let currentSession = "pomodoro"; // "pomodoro" | "shortBreak" | "longBreak"
let remainingSeconds = WORK_MINUTES * 60;
let isRunning = false;
let endTimeMs = null;
let intervalId = null;

function secondsToMMSS(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function durationSecondsForMode(m) {
  return m === "work" ? WORK_MINUTES * 60 : BREAK_MINUTES * 60;
}

function durationSecondsForSession(session) {
  if (session === "pomodoro") return WORK_MINUTES * 60;
  if (session === "longBreak") return LONG_BREAK_MINUTES * 60;
  return BREAK_MINUTES * 60;
}

function setActiveTab(session) {
  pomodoroTab.classList.toggle("active", session === "pomodoro");
  shortBreakTab.classList.toggle("active", session === "shortBreak");
  longBreakTab.classList.toggle("active", session === "longBreak");
}

function updateUI() {
  modeLabel.textContent = mode === "work" ? "WORK" : "BREAK";
  timerDisplay.textContent = secondsToMMSS(remainingSeconds);
  setActiveTab(currentSession);
}

function setButtons() {
  startBtn.disabled = false;
  startBtn.textContent = isRunning ? "pause" : "start";
  startBtn.setAttribute("aria-label", isRunning ? "Pause timer" : "Start timer");
  pauseBtn.disabled = !isRunning;
  appRoot.classList.toggle("running", isRunning);
}

function tick() {
  if (!isRunning || !endTimeMs) return;

  // Compute remaining time from the target end timestamp.
  // This avoids noticeable drift compared to subtracting "1" every second.
  remainingSeconds = Math.max(0, Math.ceil((endTimeMs - Date.now()) / 1000));
  updateUI();

  if (remainingSeconds === 0) {
    // Time's up: pomodoro -> short break; any break -> pomodoro.
    if (currentSession === "pomodoro") {
      currentSession = "shortBreak";
      mode = "break";
    } else {
      currentSession = "pomodoro";
      mode = "work";
    }
    remainingSeconds = durationSecondsForSession(currentSession);
    updateUI();

    if (isRunning) {
      endTimeMs = Date.now() + remainingSeconds * 1000;
    }
  }
}

function setSession(session) {
  currentSession = session;
  mode = session === "pomodoro" ? "work" : "break";
  remainingSeconds = durationSecondsForSession(session);

  if (isRunning) {
    endTimeMs = Date.now() + remainingSeconds * 1000;
  }

  updateUI();
  setButtons();
}

function start() {
  if (isRunning) return;

  isRunning = true;
  endTimeMs = Date.now() + remainingSeconds * 1000;
  setButtons();

  if (intervalId) clearInterval(intervalId);
  intervalId = setInterval(tick, 250);
}

function pause() {
  if (!isRunning) return;

  isRunning = false;
  remainingSeconds = Math.max(0, Math.ceil((endTimeMs - Date.now()) / 1000));
  endTimeMs = null;

  if (intervalId) clearInterval(intervalId);
  intervalId = null;

  setButtons();
  updateUI();
}

function reset() {
  pause();

  // Basic version: reset back to a fresh WORK session.
  currentSession = "pomodoro";
  mode = "work";
  remainingSeconds = durationSecondsForSession(currentSession);

  updateUI();
  setButtons();
}

function nextSession() {
  if (currentSession === "pomodoro") {
    setSession("shortBreak");
  } else {
    setSession("pomodoro");
  }
}

function toggleStartPause() {
  if (isRunning) {
    pause();
  } else {
    start();
  }
}

// Wire up buttons
startBtn.addEventListener("click", toggleStartPause);
pauseBtn.addEventListener("click", pause);
resetBtn.addEventListener("click", reset);
nextBtn.addEventListener("click", nextSession);
pomodoroTab.addEventListener("click", () => setSession("pomodoro"));
shortBreakTab.addEventListener("click", () => setSession("shortBreak"));
longBreakTab.addEventListener("click", () => setSession("longBreak"));

function onTabKeydown(event, session) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    setSession(session);
  }
}

pomodoroTab.addEventListener("keydown", (event) => onTabKeydown(event, "pomodoro"));
shortBreakTab.addEventListener("keydown", (event) => onTabKeydown(event, "shortBreak"));
longBreakTab.addEventListener("keydown", (event) => onTabKeydown(event, "longBreak"));

// Initial render
updateUI();
setButtons();
}

