const CURRENCY = "₹";
const KEY = "studentExpenses";
const $ = (id) => document.getElementById(id);

// Saved data: one monthly budget and a list of expenses
let data = { budget: 0, expenses: [] };
try {
  data = JSON.parse(localStorage.getItem(KEY)) || data;
} catch (e) {
  console.warn("Could not load saved data", e);
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    console.warn("Could not save data", e);
  }
}

// Today's date as YYYY-MM-DD in local time
function todayString() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const money = (n) =>
  CURRENCY + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

const total = (items) => items.reduce((sum, e) => sum + e.amount, 0);

// Creates an element; textContent keeps user input safe from HTML injection
function el(tag, text = "", className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

function bar(percent) {
  const outer = el("div", "", "bar");
  const inner = el("span");
  inner.style.width = percent + "%";
  outer.append(inner);
  return outer;
}

function render() {
  const month = $("month").value;
  const today = todayString();
  const items = data.expenses
    .filter((e) => e.date.startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date));
  const spent = total(items);
  const { budget } = data;
  const left = budget - spent;
  const used = budget ? (spent / budget) * 100 : 0;

  // Summary
  $("bigLabel").textContent = !budget ? "Spent this month" : left < 0 ? "Over budget by" : "Left to spend";
  $("bigValue").textContent = money(budget ? Math.abs(left) : spent);
  $("budgetBar").style.width = Math.min(used, 100) + "%";
  $("budgetBar").className = used >= 100 ? "over" : "";

  let status = "Save a monthly budget to see what you have left.";
  if (budget) {
    status = `${money(spent)} spent of ${money(budget)}.`;
    if (used > 100) status += " You have crossed your budget.";
    else if (used >= 80) status += " Careful, you have used over 80%.";
  }
  $("status").textContent = status;
  $("today").textContent = money(total(data.expenses.filter((e) => e.date === today)));

  let perDay = "–";
  if (budget && month === today.slice(0, 7)) {
    const [y, m, d] = today.split("-").map(Number);
    const daysLeft = new Date(y, m, 0).getDate() - d + 1;
    perDay = money(Math.max(left, 0) / daysLeft);
  }
  $("perDay").textContent = perDay;

  // Category breakdown
  const byCategory = {};
  items.forEach((e) => (byCategory[e.category] = (byCategory[e.category] || 0) + e.amount));
  const rows = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([name, sum]) => {
      const percent = Math.round((sum / spent) * 100);
      const li = el("li");
      li.append(el("span", name, "info"), el("span", `${money(sum)} (${percent}%)`), bar(percent));
      return li;
    });
  $("categories").replaceChildren(...(rows.length ? rows : [el("li", "Add an expense to see your spending by category.")]));

  // Expense list
  const list = items.map((e) => {
    const li = el("li");
    const info = el("div", "", "info");
    info.append(el("strong", e.desc), el("small", `${e.category}, ${e.date}`));
    const del = el("button", "Delete");
    del.onclick = () => {
      // First click asks, second click deletes
      if (del.textContent === "Delete") {
        del.textContent = "Confirm delete";
        setTimeout(() => (del.textContent = "Delete"), 3000);
        return;
      }
      data.expenses = data.expenses.filter((x) => x.id !== e.id);
      save();
      render();
    };
    li.append(info, el("span", money(e.amount)), del);
    return li;
  });
  $("list").replaceChildren(...(list.length ? list : [el("li", "No expenses for this month yet.")]));
}

$("budgetForm").addEventListener("submit", (event) => {
  event.preventDefault();
  data.budget = Number($("budget").value);
  save();
  render();
});

$("expenseForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const desc = $("desc").value.trim();
  const amount = Number($("amount").value);
  if (!desc || amount <= 0) return;

  const date = $("date").value;
  data.expenses.push({ id: Date.now(), desc, amount, date, category: $("category").value });
  save();
  $("month").value = date.slice(0, 7);
  $("desc").value = "";
  $("amount").value = "";
  $("desc").focus();
  render();
});

$("month").addEventListener("change", render);

// Starting values
$("date").value = todayString();
$("month").value = todayString().slice(0, 7);
$("budget").value = data.budget || "";
render();
