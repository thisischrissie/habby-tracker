const STORAGE_KEY = "habitTracker.habits.v1";
const META_KEY = "habitTracker.meta.v2";

const BASE_XP = 10;
const DAILY_INCOMPLETE_PENALTY = 5;
const STREAK_MILESTONES = { 3: 20, 7: 30, 14: 50 };
const EVOLUTION_STAGES = [
  { minXp: 0, name: "Egg", level: 0, title: "Habby the egg" },
  { minXp: 30, name: "Hatchling", level: 1, title: "Habby the hatchling" },
  { minXp: 100, name: "Child", level: 2, title: "Habby the child" },
  { minXp: 200, name: "Teen", level: 3, title: "Habby the teen" },
  { minXp: 500, name: "Final", level: 4, title: "Habby ultimate form" }
];

const STARTER_HABITS = [
  { id: "h1", name: "Morning run", currentStreak: 14, completedToday: true, lastCompletedDate: getTodayISO() },
  { id: "h2", name: "Read 20 mins", currentStreak: 7, completedToday: true, lastCompletedDate: getTodayISO() },
  { id: "h3", name: "Drink 2L water", currentStreak: 3, completedToday: false, lastCompletedDate: getISODateOffset(-1) },
  { id: "h4", name: "Meditate", currentStreak: 2, completedToday: false, lastCompletedDate: getISODateOffset(-1) },
  { id: "h5", name: "No social media", currentStreak: 0, completedToday: false, lastCompletedDate: null }
];

const state = { habits: [], meta: createDefaultMeta() };

const habitListEl = document.getElementById("habitList");
const todayDateLabelEl = document.getElementById("todayDateLabel");
const addHabitBtn = document.getElementById("addHabitBtn");
const habbyNameEl = document.getElementById("habbyName");
const habbyLevelEl = document.getElementById("habbyLevel");
const habbySvgEl = document.getElementById("habbySvg");
const habbyXpTextEl = document.getElementById("habbyXpText");
const habbyXpFillEl = document.getElementById("habbyXpFill");
const happinessFillEl = document.getElementById("happinessFill");
const energyFillEl = document.getElementById("energyFill");
const healthFillEl = document.getElementById("healthFill");

init();

function init() {
  setDateLabel();
  state.habits = loadHabits();
  state.meta = loadMeta();
  runDailyRollover();
  render();
  addHabitBtn.addEventListener("click", onAddHabit);
}

function render() {
  renderHabbyCard();
  renderHabits();
}

function renderHabbyCard() {
  const stageData = getHabbyStage(state.meta.totalXp);
  const xpProgress = getXpProgress(state.meta.totalXp);
  const completionRate = getCompletionRate();

  habbyNameEl.textContent = stageData.stage.title;
  habbyLevelEl.textContent = `${stageData.stage.name} - Level ${stageData.stage.level}`;
  habbySvgEl.innerHTML = getHabbySvg(stageData.stage.level);
  habbyXpTextEl.textContent = `${xpProgress.current} / ${xpProgress.goal}`;
  habbyXpFillEl.style.width = `${xpProgress.percent}%`;
  habbyXpFillEl.parentElement.setAttribute("aria-valuenow", String(xpProgress.percent));

  happinessFillEl.style.width = `${Math.max(20, completionRate)}%`;
  energyFillEl.style.width = `${Math.max(18, xpProgress.percent)}%`;
  healthFillEl.style.width = `${Math.max(12, Math.round(stageData.stage.level * 25))}%`;
}

function renderHabits() {
  habitListEl.innerHTML = "";

  if (state.habits.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "No habits yet. Tap + Add habit to create your first one.";
    habitListEl.appendChild(empty);
    return;
  }

  state.habits.forEach((habit) => {
    const item = document.createElement("li");
    item.className = `habit-item ${habit.completedToday ? "done" : "todo"}`;

    const main = document.createElement("div");
    main.className = "habit-main";

    const checkBtn = document.createElement("button");
    checkBtn.className = `check-btn ${habit.completedToday ? "done" : ""}`;
    checkBtn.type = "button";
    checkBtn.textContent = "✓";
    checkBtn.setAttribute("aria-label", `${habit.name} complete toggle`);
    checkBtn.addEventListener("click", () => toggleHabit(habit.id));

    const textWrap = document.createElement("div");
    textWrap.className = "habit-text";

    const name = document.createElement("p");
    name.className = "habit-name";
    name.textContent = habit.name;

    const streak = document.createElement("p");
    streak.className = "habit-streak";
    streak.textContent = formatStreakText(habit.currentStreak);

    textWrap.append(name, streak);
    main.append(checkBtn, textWrap);

    const xpBadge = document.createElement("span");
    xpBadge.className = `xp-badge ${habit.completedToday ? "active" : "muted"}`;
    xpBadge.textContent = `+${BASE_XP} XP`;

    item.append(main, xpBadge);
    habitListEl.appendChild(item);
  });
}

function toggleHabit(habitId) {
  const today = getTodayISO();

  state.habits = state.habits.map((habit) => {
    if (habit.id !== habitId) {
      return habit;
    }

    const next = { ...habit };
    if (next.completedToday) {
      next.completedToday = false;
      adjustXp(-BASE_XP);
      return next;
    }

    next.completedToday = true;
    adjustXp(BASE_XP);

    if (next.lastCompletedDate !== today) {
      if (next.lastCompletedDate && isYesterday(next.lastCompletedDate, today)) {
        next.currentStreak = (next.currentStreak || 0) + 1;
      } else {
        next.currentStreak = 1;
      }
      next.lastCompletedDate = today;
      awardMilestoneBonus(next);
    }

    return next;
  });

  saveAll();
  render();
}

function awardMilestoneBonus(habit) {
  const milestones = state.meta.milestonesAwardedByHabit[habit.id] || { "3": false, "7": false, "14": false };
  [3, 7, 14].forEach((target) => {
    if (!milestones[String(target)] && habit.currentStreak >= target) {
      adjustXp(STREAK_MILESTONES[target]);
      milestones[String(target)] = true;
    }
  });
  state.meta.milestonesAwardedByHabit[habit.id] = milestones;
}

function onAddHabit() {
  const raw = window.prompt("Habit name:");
  const name = raw ? raw.trim() : "";
  if (!name) {
    return;
  }

  state.habits.push({
    id: `h-${Date.now()}`,
    name,
    currentStreak: 0,
    completedToday: false,
    lastCompletedDate: null
  });

  saveAll();
  render();
}

function runDailyRollover() {
  const today = getTodayISO();
  const lastOpenDate = state.meta.lastOpenDate;

  if (lastOpenDate && lastOpenDate !== today && state.meta.lastPenaltyDate !== today) {
    const incompleteCount = state.habits.filter((habit) => !habit.completedToday).length;
    adjustXp(-(incompleteCount * DAILY_INCOMPLETE_PENALTY));
    state.meta.lastPenaltyDate = today;
  }

  if (lastOpenDate !== today) {
    state.habits = state.habits.map((habit) => ({ ...habit, completedToday: false }));
  }

  state.meta.lastOpenDate = today;
  saveAll();
}

function loadHabits() {
  const parsed = safeParseJSON(localStorage.getItem(STORAGE_KEY));
  if (!Array.isArray(parsed)) {
    return [...STARTER_HABITS];
  }
  return parsed.map(sanitizeHabit).filter(Boolean);
}

function loadMeta() {
  const parsed = safeParseJSON(localStorage.getItem(META_KEY));
  return sanitizeMeta(parsed);
}

function saveAll() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.habits));
  localStorage.setItem(META_KEY, JSON.stringify(state.meta));
}

function sanitizeHabit(value) {
  if (!value || typeof value !== "object") {
    return null;
  }
  return {
    id: String(value.id || `h-${Math.random().toString(36).slice(2)}`),
    name: String(value.name || "Untitled habit"),
    currentStreak: Number.isFinite(value.currentStreak) ? value.currentStreak : 0,
    completedToday: Boolean(value.completedToday),
    lastCompletedDate: value.lastCompletedDate ? String(value.lastCompletedDate) : null
  };
}

function sanitizeMeta(value) {
  const defaults = createDefaultMeta();
  if (!value || typeof value !== "object") {
    return defaults;
  }
  return {
    totalXp: Number.isFinite(value.totalXp) ? Math.max(0, value.totalXp) : defaults.totalXp,
    lastOpenDate: typeof value.lastOpenDate === "string" ? value.lastOpenDate : defaults.lastOpenDate,
    lastPenaltyDate: typeof value.lastPenaltyDate === "string" ? value.lastPenaltyDate : defaults.lastPenaltyDate,
    milestonesAwardedByHabit:
      value.milestonesAwardedByHabit && typeof value.milestonesAwardedByHabit === "object"
        ? value.milestonesAwardedByHabit
        : {}
  };
}

function createDefaultMeta() {
  return {
    totalXp: 0,
    lastOpenDate: null,
    lastPenaltyDate: null,
    milestonesAwardedByHabit: {}
  };
}

function getHabbyStage(totalXp) {
  let current = EVOLUTION_STAGES[0];
  EVOLUTION_STAGES.forEach((stage) => {
    if (totalXp >= stage.minXp) {
      current = stage;
    }
  });
  return { stage: current };
}

function getXpProgress(totalXp) {
  let currentStageIndex = 0;
  for (let i = 0; i < EVOLUTION_STAGES.length; i += 1) {
    if (totalXp >= EVOLUTION_STAGES[i].minXp) {
      currentStageIndex = i;
    }
  }
  const currentStage = EVOLUTION_STAGES[currentStageIndex];
  const nextStage = EVOLUTION_STAGES[currentStageIndex + 1];

  if (!nextStage) {
    return { current: totalXp, goal: totalXp, percent: 100 };
  }

  const span = nextStage.minXp - currentStage.minXp;
  const withinStage = totalXp - currentStage.minXp;
  const percent = Math.max(0, Math.min(100, Math.round((withinStage / span) * 100)));
  return { current: totalXp, goal: nextStage.minXp, percent };
}

function getCompletionRate() {
  if (!state.habits.length) {
    return 0;
  }
  const completed = state.habits.filter((habit) => habit.completedToday).length;
  return Math.round((completed / state.habits.length) * 100);
}

function getHabbySvg(level) {
  if (level === 0) {
    return `
      <svg viewBox="0 0 120 120" aria-hidden="true" class="habby-svg">
        <ellipse cx="60" cy="60" rx="34" ry="42" fill="#e4e1fb" stroke="#9f96f2" stroke-width="3"></ellipse>
        <circle cx="48" cy="55" r="4" fill="#b9b4ea"></circle>
        <circle cx="72" cy="60" r="4" fill="#b9b4ea"></circle>
      </svg>
    `;
  }
  if (level === 1) {
    return `
      <svg viewBox="0 0 120 120" aria-hidden="true" class="habby-svg">
        <circle cx="60" cy="62" r="34" fill="#d9f0ea" stroke="#68c6ad" stroke-width="3"></circle>
        <circle cx="48" cy="58" r="4" fill="#2d8f78"></circle>
        <circle cx="72" cy="58" r="4" fill="#2d8f78"></circle>
        <path d="M45 72 Q60 82 75 72" fill="none" stroke="#2d8f78" stroke-width="3" />
      </svg>
    `;
  }
  if (level === 2) {
    return `
      <svg viewBox="0 0 120 120" aria-hidden="true" class="habby-svg">
        <rect x="30" y="30" width="60" height="60" rx="22" fill="#e2f1ff" stroke="#86b1e7" stroke-width="3"></rect>
        <circle cx="48" cy="55" r="4" fill="#4b6e9f"></circle>
        <circle cx="72" cy="55" r="4" fill="#4b6e9f"></circle>
        <path d="M45 72 L75 72" stroke="#4b6e9f" stroke-width="3" />
      </svg>
    `;
  }
  if (level === 3) {
    return `
      <svg viewBox="0 0 120 120" aria-hidden="true" class="habby-svg">
        <polygon points="60,18 92,42 80,88 40,88 28,42" fill="#ffe9d7" stroke="#e2a06f" stroke-width="3"></polygon>
        <circle cx="48" cy="55" r="4" fill="#9a5c34"></circle>
        <circle cx="72" cy="55" r="4" fill="#9a5c34"></circle>
        <path d="M43 72 Q60 79 77 72" fill="none" stroke="#9a5c34" stroke-width="3" />
      </svg>
    `;
  }
  return `
    <svg viewBox="0 0 120 120" aria-hidden="true" class="habby-svg">
      <path d="M60 18 L82 28 L94 50 L88 78 L60 98 L32 78 L26 50 L38 28 Z" fill="#fde2f0" stroke="#d47bb4" stroke-width="3"></path>
      <circle cx="48" cy="55" r="4" fill="#a64d7f"></circle>
      <circle cx="72" cy="55" r="4" fill="#a64d7f"></circle>
      <path d="M42 73 Q60 88 78 73" fill="none" stroke="#a64d7f" stroke-width="3" />
    </svg>
  `;
}

function formatStreakText(streak) {
  if (!streak || streak <= 0) {
    return "Start a streak!";
  }
  if (streak === 1) {
    return "1 day streak";
  }
  return `${streak} day streak`;
}

function adjustXp(amount) {
  state.meta.totalXp = Math.max(0, state.meta.totalXp + amount);
}

function setDateLabel() {
  const today = new Date();
  const formatted = today.toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "short"
  });
  todayDateLabelEl.textContent = formatted;
}

function getTodayISO() {
  return formatLocalDateISO(new Date());
}

function getISODateOffset(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return formatLocalDateISO(d);
}

function isYesterday(lastDateISO, todayISO) {
  const todayDate = new Date(`${todayISO}T00:00:00`);
  const yesterday = new Date(todayDate);
  yesterday.setDate(todayDate.getDate() - 1);
  return lastDateISO === formatLocalDateISO(yesterday);
}

function formatLocalDateISO(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function safeParseJSON(raw) {
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch (_error) {
    return null;
  }
}
