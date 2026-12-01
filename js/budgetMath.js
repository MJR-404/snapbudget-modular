// Pure Budget & Analytics Calculations
// Isolated from DOM manipulation for easy unit testing or framework hooks/composables.

export function filterTransactionsByMonth(transactions, monthKey) {
  if (!monthKey) return transactions;
  return transactions.filter((tx) => (tx.date || "").startsWith(monthKey));
}

export function calculateBudgetSummary(categories, monthTransactions) {
  const totalBudget = categories.reduce((sum, cat) => sum + (Number(cat.monthlyBudget) || 0), 0);

  const spentByCategory = {};
  for (const cat of categories) {
    spentByCategory[cat.id] = 0;
  }

  let totalSpent = 0;
  let totalIncome = 0;

  for (const tx of monthTransactions) {
    const amt = Number(tx.amount) || 0;
    if (tx.type === "income") {
      totalIncome += amt;
    } else {
      totalSpent += amt;
      if (Object.prototype.hasOwnProperty.call(spentByCategory, tx.categoryId)) {
        spentByCategory[tx.categoryId] += amt;
      }
    }
  }

  const remainingBudget = totalBudget - totalSpent;
  const netCashflow = totalIncome - totalSpent;
  const usagePercent = totalBudget > 0 ? Math.min(100, (totalSpent / totalBudget) * 100) : 0;

  return {
    totalBudget,
    totalSpent,
    totalIncome,
    remainingBudget,
    netCashflow,
    usagePercent,
    spentByCategory,
  };
}

export function filterTransactions(transactions, { categoryId, type, search }) {
  const q = (search || "").trim().toLowerCase();

  return transactions.filter((tx) => {
    if (categoryId && tx.categoryId !== categoryId) return false;
    if (type && type !== "all" && tx.type !== type) return false;
    if (q && !(tx.note || "").toLowerCase().includes(q)) return false;
    return true;
  });
}
