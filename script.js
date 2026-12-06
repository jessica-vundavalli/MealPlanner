/* =========================================================
   Meal Planner
   Plain JavaScript, no libraries. Everything is saved in
   this browser's localStorage.

   Sections:
   1. Settings you can tweak (themes, levels, badges, points)
   2. Saving and loading
   3. Date helpers
   4. Points, levels, streaks and badges
   5. Drawing the page
   6. Add / edit / delete meals
   7. Settings, backup, tabs and other buttons
   ========================================================= */

/* =========================================================
   1. SETTINGS YOU CAN TWEAK
   ========================================================= */
const STORAGE_KEY = "mealplanner-v3";
const OLD_STORAGE_KEY = "mealplanner-v2-meals"; // from the old version, moved over once

const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Snack"];
const MAIN_MEALS = ["Breakfast", "Lunch", "Dinner"];

const POINTS = {
  slot: 10,        // first meal of a type on a day
  fullMacros: 5,   // that meal has calories, protein, carbs and fat
  fullDay: 15,     // breakfast + lunch + dinner on one day
  logDay: 10       // each real day you log at least one meal
};

// points needed to reach each level (level 1 starts at 0)
const LEVELS = [
  { at: 0,    name: "Sprout" },
  { at: 50,   name: "Snacker" },
  { at: 120,  name: "Home Cook" },
  { at: 220,  name: "Prep Pro" },
  { at: 350,  name: "Line Cook" },
  { at: 520,  name: "Sous Chef" },
  { at: 750,  name: "Head Chef" },
  { at: 1000, name: "Chef de Cuisine" },
  { at: 1300, name: "Master Chef" },
  { at: 1700, name: "Kitchen Legend" }
];

// level 1 themes are free from the start; the rest unlock as you level up
const THEMES = [
  { id: "fresh",    name: "Fresh",    level: 1, colors: ["#f6f7f5", "#2f9e6b", "#ffffff"] },
  { id: "ocean",    name: "Ocean",    level: 1, colors: ["#f6f7f5", "#1f7fb8", "#ffffff"] },
  { id: "berry",    name: "Berry",    level: 1, colors: ["#f6f7f5", "#b9437d", "#ffffff"] },
  { id: "citrus",   name: "Citrus",   level: 3, colors: ["#f6f7f5", "#e5762b", "#ffffff"] },
  { id: "kitchen",  name: "Kitchen",  level: 5, colors: ["#f7f1e6", "#c4623a", "#fffaf2"] },
  { id: "midnight", name: "Midnight", level: 7, colors: ["#111318", "#a3e635", "#1b1e26"] },
  { id: "gold",     name: "Gold",     level: 9, colors: ["#f6f7f5", "#b8891a", "#ffffff"] }
];

const BADGES = [
  { id: "first",   icon: "🥄", name: "First Bite",    desc: "Log your first meal" },
  { id: "fullday", icon: "🍽️", name: "Full Plate",    desc: "Plan breakfast, lunch and dinner on one day" },
  { id: "macros",  icon: "🔬", name: "Macro Tracker", desc: "Fill in all nutrition for 10 meals" },
  { id: "week",    icon: "📅", name: "Week Planner",  desc: "Have a meal on all 7 days of one week" },
  { id: "streak3", icon: "🔥", name: "On a Roll",     desc: "Log meals 3 days in a row" },
  { id: "streak7", icon: "⚡", name: "Unstoppable",   desc: "Log meals 7 days in a row" },
  { id: "meals25", icon: "🏆", name: "Regular",       desc: "Plan 25 meals in total" }
];

/* =========================================================
   2. SAVING AND LOADING
   ========================================================= */
function defaultState() {
  return {
    meals: [],
    logDays: [],          // real dates (YYYY-MM-DD) you logged something on
    log: [],              // activity log, newest first
    badges: [],           // badge ids you have earned (they stay earned)
    maxLevel: 1,          // highest level reached (unlocks stay unlocked)
    myFoods: [],          // foods you added yourself or picked from the online search
    settings: { theme: "fresh", dark: false, large: false, contrast: false, motion: false, apiKey: "" }
  };
}

function loadState() {
  let state = defaultState();
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      state = Object.assign(state, JSON.parse(saved));
      state.myFoods = state.myFoods || [];
      state.settings = Object.assign(defaultState().settings, state.settings);
    } else {
      state.meals = migrateOldMeals();
    }
  } catch (e) {
    console.warn("Could not read saved data, starting fresh.", e);
  }
  return state;
}

// The old version saved meals by weekday name only ("Monday").
// Put them on this week's dates so nothing is lost.
function migrateOldMeals() {
  try {
    const old = JSON.parse(localStorage.getItem(OLD_STORAGE_KEY) || "[]");
    if (!Array.isArray(old) || old.length === 0) return [];
    const monday = startOfWeek(new Date());
    const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    return old.map(function (m) {
      const offset = Math.max(0, dayNames.indexOf(m.day));
      return {
        id: makeId(),
        name: m.name || "Meal",
        date: toISO(addDays(monday, offset)),
        type: MEAL_TYPES.includes(m.type) ? m.type : "Snack",
        ingredients: m.ingredients === "Not specified" ? "" : (m.ingredients || ""),
        // the old version saved blanks as 0, so treat 0 as "not filled in"
        calories: m.calories || null,
        protein: m.protein || null,
        carbs: m.carbs || null,
        fat: m.fat || null,
        notes: m.notes || "",
        createdAt: m.timestamp || new Date().toISOString()
      };
    });
  } catch (e) {
    return [];
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    toast("Couldn't save. Your browser storage may be full.");
  }
}

let state = loadState();
let viewWeekStart = startOfWeek(new Date()); // Monday of the week on screen
let editingId = null;                        // id of the meal being edited, or null when adding

/* =========================================================
   3. DATE HELPERS
   Dates are stored as "YYYY-MM-DD" text in your local time.
   ========================================================= */
function toISO(d) {
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + mm + "-" + dd;
}
function fromISO(s) {
  const p = s.split("-").map(Number);
  return new Date(p[0], p[1] - 1, p[2]);
}
function addDays(d, n) {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}
function startOfWeek(d) {
  const c = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const fromMonday = (c.getDay() + 6) % 7; // Monday = 0
  return addDays(c, -fromMonday);
}
function todayISO() { return toISO(new Date()); }
function weekDates(monday) {
  const list = [];
  for (let i = 0; i < 7; i++) list.push(toISO(addDays(monday, i)));
  return list;
}
function fmt(d, opts) { return d.toLocaleDateString(undefined, opts); }
function weekRangeLabel(monday) {
  const sunday = addDays(monday, 6);
  const sameMonth = monday.getMonth() === sunday.getMonth();
  const a = fmt(monday, { month: "short", day: "numeric" });
  const b = sameMonth ? sunday.getDate() : fmt(sunday, { month: "short", day: "numeric" });
  return a + " – " + b + ", " + sunday.getFullYear();
}
function makeId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

/* =========================================================
   4. POINTS, LEVELS, STREAKS AND BADGES
   Points are worked out from your meals each time, so they
   can't get out of sync. Deleting a meal takes its points back.
   ========================================================= */
function hasAllMacros(m) {
  return m.calories != null && m.protein != null && m.carbs != null && m.fat != null;
}

function computePoints(s) {
  // one "slot" per date + meal type; extra meals in the same slot don't add points
  const slots = {};
  s.meals.forEach(function (m) {
    const key = m.date + "|" + m.type;
    slots[key] = slots[key] || hasAllMacros(m);
  });

  let total = 0;
  const byDate = {};
  Object.keys(slots).forEach(function (key) {
    total += POINTS.slot + (slots[key] ? POINTS.fullMacros : 0);
    const parts = key.split("|");
    (byDate[parts[0]] = byDate[parts[0]] || []).push(parts[1]);
  });
  Object.keys(byDate).forEach(function (date) {
    if (MAIN_MEALS.every(t => byDate[date].includes(t))) total += POINTS.fullDay;
  });
  total += s.logDays.length * POINTS.logDay;
  return total;
}

function levelFor(points) {
  let idx = 0;
  LEVELS.forEach(function (l, i) { if (points >= l.at) idx = i; });
  const next = LEVELS[idx + 1];
  const into = points - LEVELS[idx].at;
  const span = next ? next.at - LEVELS[idx].at : 1;
  return {
    num: idx + 1,
    name: LEVELS[idx].name,
    progress: next ? into / span : 1,
    toNext: next ? next.at - points : 0
  };
}

function streaks(logDays) {
  const set = new Set(logDays);
  // current streak: counts back from today (or yesterday, so it isn't broken before you log today)
  let day = new Date();
  if (!set.has(toISO(day))) day = addDays(day, -1);
  let current = 0;
  while (set.has(toISO(day))) { current++; day = addDays(day, -1); }

  let best = 0, run = 0, prev = null;
  logDays.slice().sort().forEach(function (iso) {
    const d = fromISO(iso);
    run = prev && toISO(addDays(prev, 1)) === iso ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  });
  return { current: current, best: Math.max(best, current) };
}

function earnedBadges(s) {
  const got = [];
  const st = streaks(s.logDays);
  if (s.meals.length >= 1) got.push("first");
  if (s.meals.length >= 25) got.push("meals25");
  if (s.meals.filter(hasAllMacros).length >= 10) got.push("macros");
  if (st.best >= 3) got.push("streak3");
  if (st.best >= 7) got.push("streak7");

  const typesByDate = {};
  s.meals.forEach(m => (typesByDate[m.date] = typesByDate[m.date] || new Set()).add(m.type));
  if (Object.values(typesByDate).some(set => MAIN_MEALS.every(t => set.has(t)))) got.push("fullday");

  const weeks = {};
  Object.keys(typesByDate).forEach(function (iso) {
    const wk = toISO(startOfWeek(fromISO(iso)));
    (weeks[wk] = weeks[wk] || new Set()).add(iso);
  });
  if (Object.values(weeks).some(set => set.size === 7)) got.push("week");
  return got;
}

// Call this after every change. It saves, redraws, and celebrates anything new.
function afterChange(message, pointsBefore) {
  const pointsAfter = computePoints(state);
  const diff = pointsAfter - pointsBefore;
  addLog(message, diff);

  if (diff > 0) toast('<span class="plus">+' + diff + " pts</span> " + escHtml(message));
  else if (message) toast(escHtml(message) + (diff < 0 ? ' <span class="plus">' + diff + " pts</span>" : ""));

  // level up?
  const lvl = levelFor(pointsAfter);
  if (lvl.num > state.maxLevel) {
    const unlocked = THEMES.filter(t => t.level > state.maxLevel && t.level <= lvl.num);
    state.maxLevel = lvl.num;
    celebrate();
    toast("🎉 Level " + lvl.num + ": " + lvl.name + "!" +
      (unlocked.length ? " New theme unlocked: " + unlocked.map(t => t.name).join(", ") : ""), true);
    addLog("Reached level " + lvl.num + " (" + lvl.name + ")", 0);
  }

  // new badges?
  earnedBadges(state).forEach(function (id) {
    if (!state.badges.includes(id)) {
      state.badges.push(id);
      const b = BADGES.find(x => x.id === id);
      toast(b.icon + " Badge earned: " + b.name, true);
      addLog("Earned badge: " + b.name, 0);
      celebrate();
    }
  });

  saveState();
  renderAll();
}

/* =========================================================
   5. DRAWING THE PAGE
   ========================================================= */
const $ = id => document.getElementById(id);

function escHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function mealsOn(iso) {
  return state.meals
    .filter(m => m.date === iso)
    .sort((a, b) => MEAL_TYPES.indexOf(a.type) - MEAL_TYPES.indexOf(b.type));
}

function renderHeader() {
  const thisWeek = toISO(viewWeekStart) === toISO(startOfWeek(new Date()));
  $("week-label").textContent = "Week of " + weekRangeLabel(viewWeekStart);
  $("week-title").textContent = thisWeek ? "This week" : weekRangeLabel(viewWeekStart);
  $("today-btn").classList.toggle("hidden", thisWeek);

  const pts = computePoints(state);
  const lvl = levelFor(pts);
  $("level-num").textContent = lvl.num;
  $("level-name").textContent = lvl.name;
  $("level-pts").textContent = pts + " pts";
  $("level-fill").style.width = Math.round(lvl.progress * 100) + "%";
}

// Averages are per DAY, only over days that have data, and blanks are skipped (not counted as 0).
function renderTiles() {
  const dates = weekDates(viewWeekStart);
  const weekMeals = state.meals.filter(m => dates.includes(m.date));
  const daysWithMeals = new Set(weekMeals.map(m => m.date)).size;
  $("t-meals").textContent = weekMeals.length;
  $("t-meals-note").textContent = daysWithMeals ? "across " + daysWithMeals + " of 7 days" : "nothing planned yet";

  [["calories", "t-cal", ""], ["protein", "t-pro", "g"], ["carbs", "t-carb", "g"], ["fat", "t-fat", "g"]].forEach(function (f) {
    const key = f[0];
    const totals = {};
    let blanks = 0;
    weekMeals.forEach(function (m) {
      if (m[key] == null) { blanks++; return; }
      totals[m.date] = (totals[m.date] || 0) + m[key];
    });
    const days = Object.keys(totals);
    const note = $(f[1] + "-note");
    if (days.length === 0) {
      $(f[1]).textContent = "–";
      note.textContent = weekMeals.length ? "no " + key + " entered" : " ";
      return;
    }
    const avg = Math.round(days.reduce((s, d) => s + totals[d], 0) / days.length);
    $(f[1]).textContent = avg.toLocaleString() + f[2];
    note.textContent = "over " + days.length + " day" + (days.length > 1 ? "s" : "") +
      (blanks ? " · " + blanks + " blank" : "");
  });
}

function renderWeek() {
  const grid = $("week-grid");
  grid.innerHTML = "";
  const today = todayISO();

  weekDates(viewWeekStart).forEach(function (iso) {
    const d = fromISO(iso);
    const dayMeals = mealsOn(iso);
    const col = document.createElement("div");
    col.className = "day" + (iso === today ? " today" : "");
    const isFull = MAIN_MEALS.every(t => dayMeals.some(m => m.type === t));

    let html =
      '<div class="day-head"><span class="day-name">' + fmt(d, { weekday: "short" }) + "</span>" +
      '<span class="day-date">' + (iso === today ? "Today" : fmt(d, { month: "short", day: "numeric" })) + "</span></div>";

    dayMeals.forEach(function (m) {
      html +=
        '<button class="meal t-' + m.type.toLowerCase() + '" data-edit="' + m.id + '" aria-label="Edit ' + escHtml(m.name) + '">' +
        '<span class="meal-type">' + m.type + "</span>" +
        '<span class="meal-name">' + escHtml(m.name) + "</span>" +
        (m.calories != null ? '<span class="meal-cal">' + m.calories + " cal</span>" : "") +
        "</button>";
    });
    html += '<button class="add-slot" data-add="' + iso + '">+ Add meal</button>';

    const cal = dayMeals.reduce((s, m) => s + (m.calories || 0), 0);
    html += '<div class="day-total">' + (cal ? cal.toLocaleString() + " cal" : "&nbsp;") +
      (isFull ? ' <span class="full-day-star">· full day ✓</span>' : "") + "</div>";

    col.innerHTML = html;
    grid.appendChild(col);
  });
}

function renderFilters() {
  const sel = $("filter-day");
  const keep = sel.value;
  sel.innerHTML = '<option value="all">Whole week</option>' + weekDates(viewWeekStart).map(function (iso) {
    return '<option value="' + iso + '">' + fmt(fromISO(iso), { weekday: "long", month: "short", day: "numeric" }) + "</option>";
  }).join("");
  sel.value = [...sel.options].some(o => o.value === keep) ? keep : "all";
}

function renderCards() {
  const dates = weekDates(viewWeekStart);
  const day = $("filter-day").value;
  const type = $("filter-type").value;
  const text = $("filter-text").value.trim().toLowerCase();

  const list = state.meals
    .filter(m => dates.includes(m.date))
    .filter(m => day === "all" || m.date === day)
    .filter(m => type === "all" || m.type === type)
    .filter(m => !text || (m.name + " " + m.ingredients + " " + m.notes).toLowerCase().includes(text))
    .sort((a, b) => a.date.localeCompare(b.date) || MEAL_TYPES.indexOf(a.type) - MEAL_TYPES.indexOf(b.type));

  const box = $("meal-cards");
  if (list.length === 0) {
    box.innerHTML = '<div class="empty-state">No meals match. ' +
      '<button class="btn btn-primary btn-sm" data-add="">+ Add a meal</button></div>';
    return;
  }

  box.innerHTML = list.map(function (m) {
    const macro = (v, label, unit) => '<div class="macro"><b>' + (v == null ? "–" : v + unit) + "</b><span>" + label + "</span></div>";
    return '<article class="meal-card t-' + m.type.toLowerCase() + '">' +
      '<div class="mc-head"><span class="mc-name">' + escHtml(m.name) + "</span>" +
      '<span class="mc-when">' + m.type + " · " + fmt(fromISO(m.date), { weekday: "short", month: "short", day: "numeric" }) + "</span></div>" +
      (m.ingredients ? '<div class="mc-ing">' + escHtml(m.ingredients) + "</div>" : "") +
      '<div class="macros">' + macro(m.calories, "cal", "") + macro(m.protein, "protein", "g") + macro(m.carbs, "carbs", "g") + macro(m.fat, "fat", "g") + "</div>" +
      (m.notes ? '<div class="mc-notes">' + escHtml(m.notes) + "</div>" : "") +
      '<div class="mc-actions"><button class="btn btn-ghost btn-sm" data-edit="' + m.id + '">Edit</button>' +
      '<button class="btn btn-danger-ghost btn-sm" data-delete="' + m.id + '">Delete</button></div>' +
      "</article>";
  }).join("");
}

function renderProgress() {
  const pts = computePoints(state);
  const lvl = levelFor(pts);
  const st = streaks(state.logDays);
  $("p-level-num").textContent = lvl.num;
  $("p-level-name").textContent = lvl.name;
  $("p-level-fill").style.width = Math.round(lvl.progress * 100) + "%";
  $("p-level-next").textContent = lvl.toNext ? lvl.toNext + " pts to level " + (lvl.num + 1) : "Top level reached!";
  $("p-points").textContent = pts.toLocaleString();
  $("p-streak").textContent = st.current + (st.current === 1 ? " day" : " days");
  $("p-best").textContent = "Best: " + st.best;

  $("theme-grid").innerHTML = THEMES.map(function (t) {
    const locked = t.level > state.maxLevel;
    const selected = state.settings.theme === t.id;
    return '<button class="theme-card' + (locked ? " locked" : "") + (selected ? " selected" : "") + '" data-theme="' + t.id + '"' +
      (locked ? ' aria-disabled="true"' : "") + ' aria-pressed="' + selected + '">' +
      '<span class="theme-swatch">' + t.colors.map(c => '<i style="background:' + c + '"></i>').join("") + "</span>" +
      '<span class="theme-name">' + (locked ? "🔒 " : "") + t.name + "</span>" +
      '<span class="theme-req">' + (selected ? "In use" : locked ? "Unlocks at level " + t.level : t.level === 1 ? "Free" : "Unlocked") + "</span>" +
      "</button>";
  }).join("");

  $("badge-grid").innerHTML = BADGES.map(function (b) {
    const has = state.badges.includes(b.id);
    return '<div class="badge-card' + (has ? "" : " locked") + '">' +
      '<span class="badge-icon" aria-hidden="true">' + b.icon + "</span>" +
      '<span><div class="badge-title">' + b.name + (has ? "" : " (locked)") + '</div><div class="badge-desc">' + b.desc + "</div></span></div>";
  }).join("");
}

function renderLog() {
  const list = $("log-list");
  if (state.log.length === 0) {
    list.innerHTML = '<li class="muted">Nothing yet. Add a meal to get started.</li>';
    return;
  }
  list.innerHTML = state.log.map(function (e) {
    const when = new Date(e.t).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    const pts = e.pts ? '<span class="pts' + (e.pts < 0 ? " neg" : "") + '">' + (e.pts > 0 ? "+" : "") + e.pts + " pts</span>" : "";
    return "<li><time>" + when + "</time><span>" + escHtml(e.msg) + "</span>" + pts + "</li>";
  }).join("");
}

function applySettings() {
  const s = state.settings;
  if (!THEMES.some(t => t.id === s.theme && t.level <= state.maxLevel)) s.theme = "fresh";
  document.body.className = "theme-" + s.theme;
  document.body.classList.toggle("dark", s.dark);
  document.body.classList.toggle("large", s.large);
  document.body.classList.toggle("contrast", s.contrast);
  document.body.classList.toggle("no-motion", s.motion);
  $("s-dark").checked = s.dark;
  $("s-large").checked = s.large;
  $("s-contrast").checked = s.contrast;
  $("s-motion").checked = s.motion;
}

function renderAll() {
  applySettings();
  renderHeader();
  renderTiles();
  renderWeek();
  renderFilters();
  renderCards();
  renderProgress();
  renderLog();
}

function addLog(msg, pts) {
  if (!msg) return;
  state.log.unshift({ t: new Date().toISOString(), msg: msg, pts: pts || 0 });
  state.log = state.log.slice(0, 200);
}

function toast(html, big) {
  const el = document.createElement("div");
  el.className = "toast" + (big ? " big" : "");
  el.innerHTML = html;
  $("toasts").appendChild(el);
  setTimeout(() => el.remove(), big ? 4200 : 2800);
}

function celebrate() {
  if (state.settings.motion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = $("confetti");
  const colors = ["#2f9e6b", "#e9a320", "#4a72d9", "#d9647a", "#a3e635"];
  for (let i = 0; i < 60; i++) {
    const p = document.createElement("i");
    p.style.left = Math.random() * 100 + "vw";
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = Math.random() * 0.4 + "s";
    p.style.animationDuration = 1.4 + Math.random() * 1 + "s";
    box.appendChild(p);
    setTimeout(() => p.remove(), 3000);
  }
}

// A nicer "Are you sure?" box than the browser's built-in one.
// Usage: askConfirm("Delete this?", "Delete").then(function (yes) { ... });
function askConfirm(text, yesLabel) {
  const d = $("confirm-dialog");
  $("confirm-text").textContent = text;
  $("confirm-yes").textContent = yesLabel || "Delete";
  d.showModal();
  $("confirm-no").focus();
  return new Promise(function (resolve) {
    function finish(answer) {
      $("confirm-yes").onclick = $("confirm-no").onclick = d.onclose = null;
      if (d.open) d.close();
      resolve(answer);
    }
    $("confirm-yes").onclick = () => finish(true);
    $("confirm-no").onclick = () => finish(false);
    d.onclose = () => finish(false);
  });
}

/* =========================================================
   6. ADD / EDIT / DELETE MEALS
   ========================================================= */
const dialog = $("meal-dialog");
const form = $("meal-form");
const numberFields = ["calories", "protein", "carbs", "fat"];

function openMealDialog(meal, date) {
  editingId = meal ? meal.id : null;
  form.reset();
  clearErrors();
  $("meal-dialog-title").textContent = meal ? "Edit meal" : "Add a meal";
  $("save-btn").textContent = meal ? "Save changes" : "Save meal";
  $("delete-in-dialog").classList.toggle("hidden", !meal);

  const thisWeek = weekDates(viewWeekStart);
  $("f-date").value = meal ? meal.date : (date || (thisWeek.includes(todayISO()) ? todayISO() : thisWeek[0]));

  // ingredient rows (copied, so Cancel throws away changes)
  currentItems = meal && meal.items ? meal.items.map(it => Object.assign({}, it)) : [];
  oldIngredientsText = meal && !meal.items && meal.ingredients ? meal.ingredients : "";
  $("ing-old").textContent = oldIngredientsText ? "Ingredients written before: " + oldIngredientsText : "";
  $("ing-old").classList.toggle("hidden", !oldIngredientsText);
  resetIngredientInput();
  renderItems(false);

  if (meal) {
    $("f-name").value = meal.name;
    form.querySelector('input[name="f-type"][value="' + meal.type + '"]').checked = true;
    numberFields.forEach(f => $("f-" + f).value = meal[f] == null ? "" : meal[f]);
    $("f-notes").value = meal.notes || "";
  }
  dialog.showModal();
  $("f-name").focus();
}

function clearErrors() {
  $("form-error").textContent = "";
  form.querySelectorAll(".invalid").forEach(el => el.classList.remove("invalid"));
}

function readNumber(id) {
  const raw = $(id).value.trim();
  if (raw === "") return null;          // blank means "I don't know", not 0
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : NaN;
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  clearErrors();

  const name = $("f-name").value.trim();
  const date = $("f-date").value;
  const typeInput = form.querySelector('input[name="f-type"]:checked');
  const errors = [];

  if (name.length < 2) { errors.push("Give the meal a name."); $("f-name").classList.add("invalid"); }
  if (!date) { errors.push("Pick a date."); $("f-date").classList.add("invalid"); }
  if (!typeInput) { errors.push("Pick a meal type."); form.querySelector(".type-pick").classList.add("invalid"); }

  const nums = {};
  numberFields.forEach(function (f) {
    nums[f] = readNumber("f-" + f);
    if (Number.isNaN(nums[f])) { errors.push("Nutrition numbers can't be negative."); $("f-" + f).classList.add("invalid"); }
  });

  if (errors.length) {
    $("form-error").textContent = [...new Set(errors)].join(" ");
    return;
  }

  const before = computePoints(state);
  const data = {
    name: name, date: date, type: typeInput.value,
    ingredients: currentItems.length ? currentItems.map(it => it.name + " " + it.grams + " g").join(", ") : oldIngredientsText,
    items: currentItems.length ? currentItems : undefined,
    calories: nums.calories, protein: nums.protein, carbs: nums.carbs, fat: nums.fat,
    notes: $("f-notes").value.trim()
  };

  let message;
  if (editingId) {
    const m = state.meals.find(x => x.id === editingId);
    Object.assign(m, data, { updatedAt: new Date().toISOString() });
    message = "Updated " + name;
  } else {
    state.meals.push(Object.assign({ id: makeId(), createdAt: new Date().toISOString() }, data));
    if (!state.logDays.includes(todayISO())) state.logDays.push(todayISO());
    message = "Added " + name;
  }

  dialog.close();
  // jump to the week of the meal you just saved, so you can see it
  viewWeekStart = startOfWeek(fromISO(date));
  afterChange(message, before);
});

/* ----- Ingredient builder -----
   You pick a food and a weight; we add up nutrition from
   "per 100 g" numbers: amount = per100 * grams / 100.        */
let currentItems = [];        // [{ name, grams, per: [cal, protein, carbs, fat], src }]
let oldIngredientsText = "";  // free-text ingredients from meals saved before this feature
let pickedFood = null;        // the food chosen in the search box, waiting for grams
let suggestions = [];         // what the dropdown is showing right now
let activeSuggestion = -1;

const BUILT_IN = FOODS.map(f => ({ name: f[0], per: f.slice(1), src: "list" }));

function allLocalFoods() {
  return state.myFoods.concat(BUILT_IN);
}

// every word you type must appear in the name, e.g. "rice cook" finds "White rice, cooked"
function searchLocal(text) {
  const words = text.toLowerCase().split(/[\s,]+/).filter(Boolean);
  if (!words.length) return [];
  return allLocalFoods()
    .filter(f => words.every(w => f.name.toLowerCase().includes(w)))
    .sort((a, b) => a.name.length - b.name.length) // shorter = closer match, usually
    .slice(0, 8);
}

function sourceLabel(src) {
  return src === "mine" ? "my food" : src === "usda" ? "USDA" : "";
}

function itemNutrition(it) {
  return it.per.map(v => v * it.grams / 100);
}

function renderItems(fillNumbers) {
  $("ing-rows").innerHTML = currentItems.map(function (it, i) {
    const cal = Math.round(itemNutrition(it)[0]);
    return '<li class="ing-row">' +
      '<span class="ing-name">' + escHtml(it.name) + (sourceLabel(it.src) ? '<span class="ing-src">' + sourceLabel(it.src) + "</span>" : "") + "</span>" +
      '<input type="number" min="0" inputmode="decimal" value="' + it.grams + '" data-grams="' + i + '" aria-label="Grams of ' + escHtml(it.name) + '">' +
      '<span class="ing-cal">' + cal + " cal</span>" +
      '<button type="button" class="icon-btn" data-remove-item="' + i + '" aria-label="Remove ' + escHtml(it.name) + '">✕</button>' +
      "</li>";
  }).join("");

  const hint = $("macro-hint");
  if (currentItems.length === 0) {
    hint.textContent = "Fill in all four numbers for +5 bonus points. Leave any you don't know blank.";
    hint.classList.remove("calc");
    return;
  }
  hint.textContent = "Worked out from your ingredients. You can still change the numbers.";
  hint.classList.add("calc");
  if (fillNumbers) {
    const total = [0, 0, 0, 0];
    currentItems.forEach(it => itemNutrition(it).forEach((v, k) => total[k] += v));
    numberFields.forEach((f, k) => $("f-" + f).value = Math.round(total[k]));
  }
}

function setIngMsg(text, isError) {
  $("ing-msg").textContent = text || "";
  $("ing-msg").classList.toggle("error", !!isError);
}

function resetIngredientInput() {
  pickedFood = null;
  $("ing-food").value = "";
  $("ing-grams").value = "";
  hideSuggestions();
  setIngMsg("");
  $("my-food").classList.add("hidden");
}

function showSuggestions(list, extraHtml) {
  suggestions = list;
  activeSuggestion = -1;
  const box = $("ing-suggest");
  let html = list.map(function (f, i) {
    const p = f.per;
    return '<li role="option" data-pick="' + i + '"><span>' + escHtml(f.name) +
      (f.brand ? ' <small>' + escHtml(f.brand) + "</small>" : "") + "</span>" +
      "<small>" + Math.round(p[0]) + " cal / 100 g</small></li>";
  }).join("");
  html += extraHtml || "";
  box.innerHTML = html;
  box.classList.toggle("hidden", !html);
  $("ing-food").setAttribute("aria-expanded", String(!!html));
}

function hideSuggestions() {
  $("ing-suggest").classList.add("hidden");
  $("ing-food").setAttribute("aria-expanded", "false");
}

function localSuggestions() {
  const text = $("ing-food").value.trim();
  pickedFood = null;
  if (!text) { hideSuggestions(); return; }
  const shown = escHtml(text);
  const actions =
    '<li class="action" data-online="1">Search online for "' + shown + '"</li>' +
    '<li class="action" data-myfood="1">Add "' + shown + '" as my own food</li>';
  showSuggestions(searchLocal(text), actions);
}

function pickFood(f) {
  pickedFood = f;
  $("ing-food").value = f.name;
  hideSuggestions();
  setIngMsg("");
  $("ing-grams").focus();
}

function addPickedItem() {
  if (!pickedFood) {
    const matches = searchLocal($("ing-food").value);
    if (matches.length === 1) pickedFood = matches[0];
  }
  if (!pickedFood) { setIngMsg("Pick a food from the list first.", true); $("ing-food").focus(); return; }
  const grams = Number($("ing-grams").value);
  if (!(grams > 0)) { setIngMsg("Enter how many grams.", true); $("ing-grams").focus(); return; }
  currentItems.push({ name: pickedFood.name, grams: Math.round(grams * 10) / 10, per: pickedFood.per, src: pickedFood.src });
  resetIngredientInput();
  renderItems(true);
  $("ing-food").focus();
}

// Online search in the USDA FoodData Central database (free, run by the US government).
function nutrientValue(food, ids) {
  for (const id of ids) {
    const n = (food.foodNutrients || []).find(x => x.nutrientId === id);
    if (n && typeof n.value === "number") return n.value;
  }
  return 0;
}

function searchOnline() {
  const text = $("ing-food").value.trim();
  if (!text) return;
  const key = (state.settings.apiKey || "").trim() || "DEMO_KEY";
  showSuggestions([], '<li class="heading">Searching the USDA database…</li>');
  const url = "https://api.nal.usda.gov/fdc/v1/foods/search?pageSize=15&api_key=" + encodeURIComponent(key) +
    "&dataType=" + encodeURIComponent("Foundation,SR Legacy,Branded") + "&query=" + encodeURIComponent(text);

  fetch(url)
    .then(function (r) {
      if (r.status === 429) throw new Error("limit");
      if (r.status === 403) throw new Error("key");
      if (!r.ok) throw new Error("http");
      return r.json();
    })
    .then(function (data) {
      const found = (data.foods || []).map(function (f) {
        // values from the search are per 100 g. Calories: 1008, or 2047/2048 on some newer entries.
        return {
          name: titleCase(f.description || "Food"),
          brand: f.brandName || f.brandOwner || "",
          per: [nutrientValue(f, [1008, 2047, 2048]), nutrientValue(f, [1003]), nutrientValue(f, [1005]), nutrientValue(f, [1004])].map(v => Math.round(v * 10) / 10),
          src: "usda"
        };
      }).filter(f => f.per[0] > 0 || f.per[1] > 0);
      if (!found.length) {
        showSuggestions([], '<li class="heading">Nothing found online</li><li class="action" data-myfood="1">Add "' + escHtml(text) + '" as my own food</li>');
        return;
      }
      showSuggestions(found, "");
      $("ing-suggest").insertAdjacentHTML("afterbegin", '<li class="heading">From the USDA database</li>');
    })
    .catch(function (err) {
      hideSuggestions();
      const msg = err.message === "limit" ? "The free online search limit is used up for now. Add a free API key in Settings, or try again in an hour."
        : err.message === "key" ? "The USDA API key in Settings isn't working. Check it, or clear it to use the demo key."
        : "Couldn't reach the online food database. Check your internet connection.";
      setIngMsg(msg, true);
    });
}

function titleCase(str) {
  // USDA branded names are often ALL CAPS; make them easier to read
  return str === str.toUpperCase() ? str.toLowerCase().replace(/(^|\s)\w/g, c => c.toUpperCase()) : str;
}

// remember a food picked online, so next time it shows up without searching
function rememberFood(f) {
  if (f.src !== "usda") return;
  if (state.myFoods.some(m => m.name === f.name)) return;
  state.myFoods.unshift({ name: f.name, per: f.per, src: "usda" });
  state.myFoods = state.myFoods.slice(0, 300);
  saveState();
}

function openMyFoodForm() {
  hideSuggestions();
  $("mf-name").value = $("ing-food").value.trim();
  ["mf-cal", "mf-pro", "mf-carb", "mf-fat"].forEach(id => $(id).value = "");
  $("my-food").classList.remove("hidden");
  $("mf-cal").focus();
}

$("ing-food").addEventListener("input", localSuggestions);
$("ing-food").addEventListener("focus", function () { if (this.value && !pickedFood) localSuggestions(); });
$("ing-food").addEventListener("keydown", function (e) {
  const items = [...$("ing-suggest").querySelectorAll("li:not(.heading)")];
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    if (!items.length) return;
    e.preventDefault();
    activeSuggestion = (activeSuggestion + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items.forEach((li, i) => li.classList.toggle("active", i === activeSuggestion));
  } else if (e.key === "Enter") {
    e.preventDefault();
    if (activeSuggestion >= 0 && items[activeSuggestion]) items[activeSuggestion].click();
    else if (suggestions.length) pickFood(suggestions[0]);
    else searchOnline();
  } else if (e.key === "Escape" && !$("ing-suggest").classList.contains("hidden")) {
    e.preventDefault();
    e.stopPropagation();
    hideSuggestions();
  }
});
$("ing-grams").addEventListener("keydown", function (e) {
  if (e.key === "Enter") { e.preventDefault(); addPickedItem(); }
});
$("ing-add-btn").addEventListener("click", addPickedItem);

$("ing-suggest").addEventListener("mousedown", e => e.preventDefault()); // keep focus in the box
$("ing-suggest").addEventListener("click", function (e) {
  const li = e.target.closest("li");
  if (!li) return;
  if (li.dataset.pick !== undefined) {
    const f = suggestions[Number(li.dataset.pick)];
    rememberFood(f);
    pickFood(f);
  } else if (li.dataset.online) searchOnline();
  else if (li.dataset.myfood) openMyFoodForm();
});
document.addEventListener("click", function (e) {
  if (!e.target.closest(".ing-search")) hideSuggestions();
});

$("ing-rows").addEventListener("input", function (e) {
  const i = e.target.dataset.grams;
  if (i === undefined) return;
  currentItems[i].grams = Math.max(0, Number(e.target.value) || 0);
  e.target.closest(".ing-row").querySelector(".ing-cal").textContent = Math.round(itemNutrition(currentItems[i])[0]) + " cal";
  const total = [0, 0, 0, 0];
  currentItems.forEach(it => itemNutrition(it).forEach((v, k) => total[k] += v));
  numberFields.forEach((f, k) => $("f-" + f).value = Math.round(total[k]));
});
$("ing-rows").addEventListener("click", function (e) {
  const b = e.target.closest("[data-remove-item]");
  if (!b) return;
  currentItems.splice(Number(b.dataset.removeItem), 1);
  renderItems(true);
  if (!currentItems.length) numberFields.forEach(f => $("f-" + f).value = "");
});

$("mf-cancel").addEventListener("click", () => $("my-food").classList.add("hidden"));
$("mf-save").addEventListener("click", function () {
  const name = $("mf-name").value.trim();
  const per = ["mf-cal", "mf-pro", "mf-carb", "mf-fat"].map(id => Number($(id).value) || 0);
  if (name.length < 2) { $("mf-name").focus(); return; }
  if (per.some(v => v < 0)) return;
  const food = { name: name, per: per, src: "mine" };
  state.myFoods = state.myFoods.filter(f => f.name.toLowerCase() !== name.toLowerCase());
  state.myFoods.unshift(food);
  saveState();
  addLog("Added my own food: " + name, 0);
  $("my-food").classList.add("hidden");
  pickFood(food);
  setIngMsg("Saved. Now enter how many grams.");
});

function deleteMeal(id) {
  const m = state.meals.find(x => x.id === id);
  if (!m) return Promise.resolve(false);
  return askConfirm('Delete "' + m.name + '"?').then(function (yes) {
    if (!yes) return false;
    const before = computePoints(state);
    state.meals = state.meals.filter(x => x.id !== id);
    afterChange("Deleted " + m.name, before);
    return true;
  });
}

$("delete-in-dialog").addEventListener("click", function () {
  const id = editingId;
  dialog.close();
  deleteMeal(id);
});

/* =========================================================
   7. SETTINGS, BACKUP, TABS AND OTHER BUTTONS
   ========================================================= */
// One click handler for the whole page: buttons say what they do with data-* attributes.
document.addEventListener("click", function (e) {
  const t = e.target.closest("button, [data-close]");
  if (!t) return;

  if (t.dataset.edit) openMealDialog(state.meals.find(m => m.id === t.dataset.edit));
  else if (t.dataset.add !== undefined) openMealDialog(null, t.dataset.add || null);
  else if (t.dataset.delete) deleteMeal(t.dataset.delete);
  else if (t.dataset.close !== undefined) t.closest("dialog").close();
  else if (t.dataset.tab || t.dataset.go) showTab(t.dataset.tab || t.dataset.go);
  else if (t.dataset.theme) {
    const theme = THEMES.find(x => x.id === t.dataset.theme);
    if (theme.level > state.maxLevel) { toast("🔒 " + theme.name + " unlocks at level " + theme.level); return; }
    state.settings.theme = theme.id;
    addLog("Switched to the " + theme.name + " theme", 0);
    saveState();
    renderAll();
  }
});

function showTab(name) {
  document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b.dataset.tab === name));
  document.querySelectorAll(".panel").forEach(p => p.classList.toggle("active", p.id === "panel-" + name));
  // the week switcher and weekly numbers only make sense on the Week and Meals tabs
  const weekly = name === "week" || name === "meals";
  $("week-nav").classList.toggle("hidden", !weekly);
  $("tiles").classList.toggle("hidden", !weekly);
}

$("add-btn").addEventListener("click", () => openMealDialog(null));
$("prev-week").addEventListener("click", () => { viewWeekStart = addDays(viewWeekStart, -7); renderAll(); });
$("next-week").addEventListener("click", () => { viewWeekStart = addDays(viewWeekStart, 7); renderAll(); });
$("today-btn").addEventListener("click", () => { viewWeekStart = startOfWeek(new Date()); renderAll(); });

["filter-day", "filter-type"].forEach(id => $(id).addEventListener("change", renderCards));
$("filter-text").addEventListener("input", renderCards);

// Escape closes the food dropdown first, not the whole dialog
dialog.addEventListener("cancel", function (e) {
  if (!$("ing-suggest").classList.contains("hidden")) { e.preventDefault(); hideSuggestions(); }
});

// close a dialog by clicking the dark area around it
document.querySelectorAll("dialog").forEach(function (d) {
  d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
});

// settings
$("settings-btn").addEventListener("click", () => $("settings-dialog").showModal());
[["s-dark", "dark"], ["s-large", "large"], ["s-contrast", "contrast"], ["s-motion", "motion"]].forEach(function (pair) {
  $(pair[0]).addEventListener("change", function () {
    state.settings[pair[1]] = this.checked;
    saveState();
    applySettings();
  });
});

$("s-apikey").value = state.settings.apiKey || "";
$("s-apikey").addEventListener("change", function () {
  state.settings.apiKey = this.value.trim();
  saveState();
  toast(this.value.trim() ? "API key saved" : "Using the demo key");
});

$("clear-log-btn").addEventListener("click", function () {
  state.log = [];
  saveState();
  renderLog();
});

$("clear-all-btn").addEventListener("click", function () {
  $("settings-dialog").close();
  askConfirm("Delete ALL meals? Your level, badges and unlocked themes stay. This can't be undone.", "Delete all").then(function (yes) {
    if (!yes) return;
    const before = computePoints(state);
    state.meals = [];
    afterChange("Deleted all meals", before);
  });
});

$("export-btn").addEventListener("click", function () {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "meal-planner-backup-" + todayISO() + ".json";
  a.click();
  URL.revokeObjectURL(a.href);
  addLog("Downloaded a backup", 0);
  saveState();
  renderLog();
});

$("import-file").addEventListener("change", function () {
  const file = this.files[0];
  if (!file) return;
  file.text().then(function (text) {
    const data = JSON.parse(text);
    if (!data || !Array.isArray(data.meals)) throw new Error("not a backup");
    $("settings-dialog").close();
    return askConfirm("Replace everything here with this backup (" + data.meals.length + " meals)?", "Replace").then(function (yes) {
      if (!yes) return;
      state = Object.assign(defaultState(), data);
      state.settings = Object.assign(defaultState().settings, data.settings);
      addLog("Restored a backup with " + state.meals.length + " meals", 0);
      saveState();
      renderAll();
      toast("Backup restored");
    });
  }).catch(() => toast("That file isn't a Meal Planner backup."));
  this.value = "";
});

// keyboard shortcut: press "n" to add a new meal
document.addEventListener("keydown", function (e) {
  if (e.key === "n" && !e.metaKey && !e.ctrlKey && !document.querySelector("dialog[open]") &&
      !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    e.preventDefault();
    openMealDialog(null);
  }
});

/* ===== START ===== */
// make sure unlocks match your points (for example after the first load)
state.maxLevel = Math.max(state.maxLevel, levelFor(computePoints(state)).num);
state.badges = [...new Set(state.badges.concat(earnedBadges(state)))];
if (state.log.length === 0) addLog("Welcome! Add your first meal to start earning points.", 0);
saveState();
renderAll();
