// State & LocalStorage Persistence Layer
// Designed so `state` and actions map cleanly to React/Vue/Pinia/Redux stores later.

const STORAGE_KEY = "snapbudget_modular_state_v1";

export function getCurrentMonthKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function getTodayDateKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function createSeedState() {
  const month = getCurrentMonthKey();
  const today = getTodayDateKey();

  return {
    currency: "₱",
    selectedMonth: month,
    selectedCategoryId: null,
    categories: [
      {
        id: "cat-food",
        name: "Food & Dining",
        emoji: "🍽️",
        photoDataUrl: null,
        monthlyBudget: 8000,
        color: "#2563eb",
      },
      {
        id: "cat-transport",
        name: "Commute & Fuel",
        emoji: "🚆",
        photoDataUrl: null,
        monthlyBudget: 3500,
        color: "#0ea5e9",
      },
      {
        id: "cat-bills",
        name: "Bills & Utilities",
        emoji: "💡",
        photoDataUrl: null,
        monthlyBudget: 5000,
        color: "#8b5cf6",
      },
      {
        id: "cat-lifestyle",
        name: "Shopping & Fun",
        emoji: "🛍️",
        photoDataUrl: null,
        monthlyBudget: 4000,
        color: "#f59e0b",
      },
    ],
    transactions: [
      {
        id: "tx-1",
        type: "income",
        amount: 28000,
        date: `${month}-01`,
        categoryId: "cat-bills",
        note: "Monthly salary credit",
      },
      {
        id: "tx-2",
        type: "expense",
        amount: 1450,
        date: today,
        categoryId: "cat-food",
        note: "Weekly groceries & coffee",
      },
      {
        id: "tx-3",
        type: "expense",
        amount: 320,
        date: today,
        categoryId: "cat-transport",
        note: "Train & ride-hailing fare",
      },
    ],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw);
    return {
      ...createSeedState(),
      ...parsed,
      categories: Array.isArray(parsed.categories) ? parsed.categories : createSeedState().categories,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : createSeedState().transactions,
    };
  } catch {
    return createSeedState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("Could not save state to localStorage:", err);
  }
}
