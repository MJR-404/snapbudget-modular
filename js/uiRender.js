// DOM Rendering Layer
// Keeps UI markup generation in one place so swapping to a UI framework is straightforward.

import { formatMoney, escapeHtml } from "./imageUtils.js";

function renderAvatarMarkup(category, className = "cat-avatar") {
  if (category.photoDataUrl) {
    return `<img src="${category.photoDataUrl}" alt="${escapeHtml(category.name)}" class="${className}" />`;
  }
  const bg = category.color || "#2563eb";
  return `<div class="${className}" style="background:${bg}22;color:${bg}">${escapeHtml(category.emoji || "📌")}</div>`;
}

export function renderSummary(els, summary, categories, currency) {
  els.totalBudgetDisplay.textContent = formatMoney(summary.totalBudget, currency);
  els.totalSpentDisplay.textContent = formatMoney(summary.totalSpent, currency);
  els.remainingBudgetDisplay.textContent = formatMoney(summary.remainingBudget, currency);
  els.netCashflowDisplay.textContent = formatMoney(summary.netCashflow, currency);

  els.categoryCountMeta.textContent = `${categories.length} active categor${categories.length === 1 ? "y" : "ies"}`;
  els.budgetUsageText.textContent = `${summary.usagePercent.toFixed(1)}% of total budget used`;
  els.incomeMeta.textContent = `Income: ${formatMoney(summary.totalIncome, currency)}`;

  els.overallProgressBar.style.width = `${summary.usagePercent}%`;
  if (summary.usagePercent >= 100) {
    els.overallProgressBar.style.backgroundColor = "#dc2626";
  } else if (summary.usagePercent >= 80) {
    els.overallProgressBar.style.backgroundColor = "#d97706";
  } else {
    els.overallProgressBar.style.backgroundColor = "#2563eb";
  }
}

export function renderCategories(els, categories, spentByCategory, selectedCategoryId, currency) {
  els.clearCategoryFilterBtn.classList.toggle("hidden", !selectedCategoryId);

  if (!categories.length) {
    els.categoryGrid.innerHTML = `<div class="empty-state">No categories yet. Click "+ New Category" to create one.</div>`;
    return;
  }

  els.categoryGrid.innerHTML = categories
    .map((cat) => {
      const spent = spentByCategory[cat.id] || 0;
      const budget = Number(cat.monthlyBudget) || 0;
      const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
      const isSelected = cat.id === selectedCategoryId;

      return `
        <article class="category-card ${isSelected ? "selected" : ""}" data-cat-id="${cat.id}">
          <div class="cat-top">
            <div class="cat-avatar-wrap">
              ${renderAvatarMarkup(cat, "cat-avatar")}
              <button
                type="button"
                class="camera-badge-btn"
                data-upload-cat-id="${cat.id}"
                title="Upload category photo"
                aria-label="Upload photo for ${escapeHtml(cat.name)}"
              >📷</button>
            </div>
            <button type="button" class="edit-cat-btn" data-edit-cat-id="${cat.id}">Edit</button>
          </div>
          <div class="cat-name">${escapeHtml(cat.name)}</div>
          <div class="cat-amounts">${formatMoney(spent, currency)} / ${formatMoney(budget, currency)}</div>
          <div class="cat-bar-track">
            <div class="cat-bar-fill" style="width:${pct}%;background:${cat.color || "#2563eb"}"></div>
          </div>
        </article>
      `;
    })
    .join("");
}

export function renderCategoryDropdown(els, categories, selectedCategoryId) {
  const selected = categories.find((c) => c.id === selectedCategoryId) || categories[0] || null;

  if (!selected) {
    els.txCategoryId.value = "";
    els.txCategorySelectedContent.innerHTML = `<span>No categories available</span>`;
    els.txCategoryMenu.innerHTML = "";
    return;
  }

  els.txCategoryId.value = selected.id;
  els.txCategorySelectedContent.innerHTML = `
    ${renderAvatarMarkup(selected, "mini-thumb")}
    <span>${escapeHtml(selected.name)}</span>
  `;

  els.txCategoryMenu.innerHTML = categories
    .map(
      (cat) => `
        <button type="button" class="custom-select-option" data-option-cat-id="${cat.id}">
          ${renderAvatarMarkup(cat, "mini-thumb")}
          <span>${escapeHtml(cat.name)}</span>
        </button>
      `
    )
    .join("");
}

export function renderBreakdownChart(els, categories, spentByCategory, totalSpent, currency) {
  els.donutTotalLabel.textContent = `${currency}${Math.round(totalSpent).toLocaleString()}`;

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  const itemsWithSpend = categories
    .map((cat) => ({
      cat,
      spent: spentByCategory[cat.id] || 0,
    }))
    .filter((item) => item.spent > 0);

  if (!totalSpent || !itemsWithSpend.length) {
    els.donutChart.innerHTML = `
      <circle cx="90" cy="90" r="${radius}" fill="none" stroke="#e2e8f0" stroke-width="22" />
    `;
    els.breakdownList.innerHTML = `<div class="empty-state">No expenses recorded for this month yet.</div>`;
    return;
  }

  const slices = itemsWithSpend
    .map(({ cat, spent }) => {
      const share = spent / totalSpent;
      const dash = share * circumference;
      const circle = `
        <circle
          cx="90"
          cy="90"
          r="${radius}"
          fill="none"
          stroke="${cat.color || "#2563eb"}"
          stroke-width="22"
          stroke-dasharray="${dash} ${circumference}"
          stroke-dashoffset="${-offset}"
        />
      `;
      offset += dash;
      return circle;
    })
    .join("");

  els.donutChart.innerHTML = slices;

  els.breakdownList.innerHTML = itemsWithSpend
    .map(({ cat, spent }) => {
      const pct = ((spent / totalSpent) * 100).toFixed(1);
      return `
        <div class="breakdown-item" data-breakdown-cat-id="${cat.id}">
          <div class="breakdown-left">
            ${renderAvatarMarkup(cat, "mini-thumb")}
            <div>
              <strong>${escapeHtml(cat.name)}</strong>
              <div class="tx-sub">${pct}% of spending</div>
            </div>
          </div>
          <strong>${formatMoney(spent, currency)}</strong>
        </div>
      `;
    })
    .join("");
}

export function renderTransactions(els, transactions, categoriesById, currency) {
  els.txCountBadge.textContent = `${transactions.length} item${transactions.length === 1 ? "" : "s"}`;

  if (!transactions.length) {
    els.transactionList.innerHTML = `<div class="empty-state">No matching transactions found.</div>`;
    return;
  }

  els.transactionList.innerHTML = transactions
    .map((tx) => {
      const cat = categoriesById[tx.categoryId] || {
        name: "Uncategorized",
        emoji: "📌",
        color: "#64748b",
      };
      const sign = tx.type === "income" ? "+" : "-";

      return `
        <div class="tx-item">
          <div class="tx-main">
            ${renderAvatarMarkup(cat, "mini-thumb")}
            <div>
              <div class="tx-title">${escapeHtml(tx.note || cat.name)}</div>
              <div class="tx-sub">${escapeHtml(cat.name)} • ${escapeHtml(tx.date || "")}</div>
            </div>
          </div>
          <div class="tx-right">
            <span class="tx-amount ${tx.type}">${sign}${formatMoney(tx.amount, currency)}</span>
            <button
              type="button"
              class="icon-btn"
              data-delete-tx-id="${tx.id}"
              title="Delete transaction"
              aria-label="Delete transaction"
            >🗑️</button>
          </div>
        </div>
      `;
    })
    .join("");
}
