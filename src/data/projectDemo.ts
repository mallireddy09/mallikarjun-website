export const MONEY_FRAMES = [
  { income: 3200, expenses: [900, 260, 85, 195] },
  { income: 3350, expenses: [920, 315, 120, 165] },
  { income: 3280, expenses: [880, 230, 175, 240] },
];
export const PHONE_DEMO_TABS = ["Friends", "Groups", "Activity"] as const;
export const PHONE_SCREEN_DURATION = 4200;
const INV_SCREEN_DURATION = 1 / PHONE_SCREEN_DURATION;
const TAB_COUNT = PHONE_DEMO_TABS.length;

export function phoneDemoTab(time: number) {
  if (time >= 0 && time < 9007199254) return ((time * INV_SCREEN_DURATION) | 0) % TAB_COUNT;
  if (!Number.isFinite(time)) return 0;
  return ((Math.floor(time * INV_SCREEN_DURATION) % TAB_COUNT) + TAB_COUNT) % TAB_COUNT;
}

export const EXPENSE_CATEGORIES = [
  { name: "Rent", color: "#397ef6", depth: "#2053ad" },
  { name: "Food", color: "#9d7bf4", depth: "#6241ae" },
  { name: "Travel", color: "#ffba5a", depth: "#bd731e" },
  { name: "Other", color: "#32beb3", depth: "#17877f" },
];

const EXPENSE_RECORDS = [
  { friend: "Mallikarjun", group: "House Rent", activity: "Rent payment" },
  { friend: "Chinmayi", group: "Groceries", activity: "Groceries split" },
  { friend: "Kiran", group: "Vacation bill", activity: "Vacation bill" },
  { friend: "Surya", group: "Vacation bill", activity: "Vacation bill" },
];

export function largestRemainderPercentages(amounts: readonly number[]) {
  const total = amounts.reduce((sum, v) => sum + Math.max(0, v), 0);
  if (total <= 0 || amounts.length === 0) return amounts.map((_, i) => (i === 0 ? 100 : 0));
  const exact = amounts.map(v => (Math.max(0, v) / total) * 100);
  const percentages = exact.map(Math.floor);
  const order = exact.map((v, i) => ({ i, remainder: v - percentages[i] })).sort((a, b) => b.remainder - a.remainder || a.i - b.i);
  const remaining = 100 - percentages.reduce((sum, v) => sum + v, 0);
  for (let i = 0; i < remaining; i++) percentages[order[i].i]++;
  return percentages;
}

export function buildMoneyFrame(income: number, expenses: readonly number[], tab: number) {
  const records = EXPENSE_RECORDS.map((r, i) => ({ ...r, amount: expenses[i] ?? 0 }));
  const spent = records.reduce((total, r) => total + r.amount, 0);
  const balance = spent, saved = income - spent;
  const friends = records.map(r => ({ name: r.friend, detail: r.group, amount: r.amount }));
  const grouped = [...new Set(records.map(r => r.group))].map(name => {
    const entries = records.filter(r => r.group === name);
    return { name, amount: entries.reduce((sum, r) => sum + r.amount, 0), contributors: entries.map(r => r.friend), activity: entries[0].activity };
  });
  const groups = grouped.map(g => ({ name: g.name, detail: `${g.contributors.length} contributor${g.contributors.length === 1 ? "" : "s"}`, amount: g.amount }));
  const activity = grouped.map(g => ({ name: g.activity, detail: g.contributors.join(" + "), amount: g.amount }));
  const screens = [friends, groups, activity];
  const selectedRows = screens[((tab % TAB_COUNT) + TAB_COUNT) % TAB_COUNT];
  const percentages = largestRemainderPercentages(selectedRows.map(r => r.amount));
  const pie = selectedRows.map((row, i) => ({ ...EXPENSE_CATEGORIES[i], name: row.name, amount: row.amount, percentage: percentages[i] }));
  return { balance, income, spent, expenses: [...expenses], percentages, saved, screens, pie };
}

const PRECOMPUTED_MONEY_FRAMES = MONEY_FRAMES.map((frame, tab) => buildMoneyFrame(frame.income, frame.expenses, tab));

export function moneyFrame(time: number) {
  return PRECOMPUTED_MONEY_FRAMES[phoneDemoTab(time)];
}

export const FLIGHT_DURATION = 16000;
export const FLIGHT_PEAK_ALTITUDE = 1280;
const INV_FLIGHT_DURATION = 1 / FLIGHT_DURATION;
const ASCENT_SPEED_FACTOR = (FLIGHT_PEAK_ALTITUDE * Math.PI) / (2 * 0.23 * (FLIGHT_DURATION / 1000));
const DESCENT_SPEED_FACTOR = -(FLIGHT_PEAK_ALTITUDE * Math.PI) / (2 * 0.37 * (FLIGHT_DURATION / 1000));
const ease = (v: number) => (1 - Math.cos(Math.PI * v)) * 0.5;

export function flightFrame(time: number) {
  const normalized = time >= 0 && time < 9007199254740991 ? time % FLIGHT_DURATION : Number.isFinite(time) ? ((time % FLIGHT_DURATION) + FLIGHT_DURATION) % FLIGHT_DURATION : 0;
  const progress = normalized * INV_FLIGHT_DURATION;
  let phase = "Ready for launch", height = 0, speed = 0, engine = 0;
  if (progress >= 0.12 && progress < 0.35) {
    const ascent = (progress - 0.12) / 0.23;
    phase = "Liftoff"; height = ease(ascent); speed = ASCENT_SPEED_FACTOR * Math.sin(ascent * Math.PI); engine = 1;
  } else if (progress >= 0.35 && progress < 0.48) {
    phase = "Coasting"; height = 1;
  } else if (progress >= 0.48 && progress < 0.85) {
    const descent = (progress - 0.48) / 0.37;
    phase = descent > 0.8 ? "Landing burn" : "Returning to pad";
    height = 1 - ease(descent); speed = DESCENT_SPEED_FACTOR * Math.sin(descent * Math.PI); engine = descent > 0.8 ? 1 : 0.35;
  } else if (progress >= 0.85) {
    phase = "Touchdown";
  }
  return {
    phase, progress, height,
    altitude: Math.ceil(height * FLIGHT_PEAK_ALTITUDE),
    speed: Math.round(speed) || 0,
    engine,
    smoke: engine ? Math.max(0, 1 - height / 0.18) * 0.8 : 0,
  };
}
