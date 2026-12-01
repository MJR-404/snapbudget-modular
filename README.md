# SnapBudget — Modular Multi-File Structure

This project separates **HTML**, **CSS**, and **JavaScript** into clean, single-responsibility files so it is easy to maintain now and straightforward to port into a framework (such as **React**, **Vue**, or **Svelte**) later.

## Folder & File Layout

```text
snapbudget-modular/
├── index.html          # Semantic HTML markup & container elements
├── css/
│   └── styles.css      # Layout, CSS variables, components & responsive styles
└── js/
    ├── app.js          # Event listeners & app controller (entry point)
    ├── store.js        # Application state & localStorage persistence
    ├── budgetMath.js   # Pure budget, filtering & chart calculation functions
    ├── imageUtils.js   # Canvas square image crop/compression & formatting helpers
    └── uiRender.js     # DOM rendering functions
```

## How to Run Locally

Because `index.html` uses `<script type="module" src="js/app.js"></script>`, run it through a local static server rather than `file://` if your browser blocks ES modules:

- **VS Code:** Install the **Live Server** extension and click *Go Live*.
- **Python:** Run `python -m http.server 5500` inside `snapbudget-modular/` and open `http://localhost:5500`.
- **Node:** Run `npx serve` inside `snapbudget-modular/`.

## Mapping to a Framework Later

- **`js/store.js`** → React `useState` / Context / Zustand, Vue `reactive()` / Pinia store, or Svelte `$state`.
- **`js/budgetMath.js`** → Pure helper functions, React custom hooks (`useBudgetSummary`), or Vue `computed()`.
- **`js/imageUtils.js`** → Reusable utility module imported directly into any framework component.
- **`js/uiRender.js` + `index.html`** → Component templates/JSX (`CategoryCard`, `TransactionForm`, `DonutChart`, `CategoryModal`).
