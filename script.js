import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// PASTE YOUR firebaseConfig FROM STEP 1 HERE:
const firebaseConfig = {
    apiKey: "AIzaSyBvOzp1pGYP1MSoVN5YvGjNVKomEYsTJP8",
    authDomain: "studentpay-2326.firebaseapp.com",
    projectId: "studentpay-2326",
    storageBucket: "studentpay-2326.firebasestorage.app",
    messagingSenderId: "796450063104",
    appId: "1:796450063104:web:cf6d4a6bf0036bdf6b29e5"
  };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

document.getElementById("googleLogin").addEventListener("click", async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    const email = user.email.toLowerCase();
    const name = user.displayName || "Student";

    const users = getUsers();
    if (!users.some(u => u.email === email)) {
      users.push({ name, email, isGoogle: true });
      localStorage.setItem("sp_users", JSON.stringify(users));
    }

    currentUser = email;
    sessionStorage.setItem("sp_session", email);
    showApp();
  } catch (error) {
    console.error(error);
    alert(error.message);
  }
});


const $ = id => document.getElementById(id);
const CURRENCY = "₹";

const money = n => CURRENCY + Number(n).toLocaleString("en-IN", {
  maximumFractionDigits: 2
});

const todayString = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};

const total = items => items.reduce((s,e) => s + Number(e.amount), 0);

const getUsers = () => {
  try {
    return JSON.parse(localStorage.getItem("sp_users")) || [];
  } catch {
    return [];
  }
};

let currentUser = sessionStorage.getItem("sp_session");
let isSignup = false;

function getData() {
  try {
    return JSON.parse(localStorage.getItem("sp_data_" + currentUser))
      || {budget: 0, expenses: []};
  } catch {
    return {budget: 0, expenses: []};
  }
}

let data = {budget: 0, expenses: []};

function save() {
  localStorage.setItem("sp_data_" + currentUser, JSON.stringify(data));
}

function showApp() {
  $("authPage").classList.add("hidden");
  $("app").classList.remove("hidden");

  const user = getUsers().find(u => u.email === currentUser);
  $("userName").textContent = user?.name || "Student";

  data = getData();

  $("budget").value = data.budget || "";
  $("date").value = todayString();
  $("month").value = todayString().slice(0,7);

  render();
}

function showAuth() {
  signOut(auth).catch(() => {});
  currentUser = null;
  sessionStorage.removeItem("sp_session");
  $("app").classList.add("hidden");
  $("authPage").classList.remove("hidden");
}

// LOGIN / SIGNUP

$("switchAuth").addEventListener("click", () => {
  isSignup = !isSignup;

  $("nameLabel").classList.toggle("hidden", !isSignup);
  $("authTitle").textContent = isSignup ? "Create Account" : "Welcome Back!";
  $("authButton").textContent = isSignup ? "Sign Up" : "Login";
  $("switchText").textContent = isSignup
    ? "Already have an account?"
    : "Don't have an account?";
  $("switchAuth").textContent = isSignup ? "Login" : "Sign Up";
  $("authMessage").textContent = "";
});

$("authForm").addEventListener("submit", e => {
  e.preventDefault();

  const email = $("email").value.trim().toLowerCase();
  const password = $("password").value;
  const users = getUsers();

  if (isSignup) {
    const name = $("name").value.trim();

    if (!name) {
      $("authMessage").textContent = "Enter your name.";
      return;
    }

    if (users.some(u => u.email === email)) {
      $("authMessage").textContent = "Account already exists.";
      return;
    }

    users.push({name, email, password});

    localStorage.setItem("sp_users", JSON.stringify(users));
  } else {
    const user = users.find(
      u => u.email === email && u.password === password
    );

    if (!user) {
      $("authMessage").textContent = "Invalid email or password.";
      return;
    }
  }

  currentUser = email;
  sessionStorage.setItem("sp_session", email);
  $("authForm").reset();
  showApp();
});

$("logout").addEventListener("click", showAuth);

// WEEKLY REPORT

function getWeekRange() {
  const today = new Date();
  const day = today.getDay();
  const mondayOffset = day === 0 ? -6 : 1-day;

  const start = new Date(today);
  start.setDate(today.getDate() + mondayOffset);
  start.setHours(0,0,0,0);

  const end = new Date(start);
  end.setDate(start.getDate()+7);

  return {start,end};
}

function renderWeekly(items) {
  const {start,end} = getWeekRange();

  const weekItems = items.filter(e => {
    const d = new Date(e.date + "T00:00:00");
    return d >= start && d < end;
  });

  $("weeklyTotal").textContent = money(total(weekItems));

  const days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

  const amounts = days.map((_,i) => {
    const d = new Date(start);
    d.setDate(start.getDate()+i);

    const date = [
      d.getFullYear(),
      String(d.getMonth()+1).padStart(2,"0"),
      String(d.getDate()).padStart(2,"0")
    ].join("-");

    return total(weekItems.filter(e => e.date === date));
  });

  const max = Math.max(...amounts, 1);

  $("weeklyChart").replaceChildren();

  days.forEach((day,i) => {
    const column = document.createElement("div");
    column.className = "chart-day";

    const bar = document.createElement("div");
    bar.className = "chart-bar";
    bar.style.height = `${Math.max(2, amounts[i]/max*100)}%`;
    bar.title = money(amounts[i]);

    const label = document.createElement("small");
    label.textContent = day;

    column.append(bar,label);
    $("weeklyChart").append(column);
  });
}

// MONTHLY REPORT

function renderMonthly(items, budget) {
  const spent = total(items);

  $("monthlyTotal").textContent = money(spent);

  $("monthlyStatus").textContent = budget
    ? `${money(spent)} spent of ${money(budget)} budget`
    : "Your total monthly spending";

  const categories = {};

  items.forEach(e => {
    categories[e.category] = (categories[e.category] || 0) + Number(e.amount);
  });

  const container = $("monthlyCategories");
  container.replaceChildren();

  Object.entries(categories)
    .sort((a,b) => b[1]-a[1])
    .forEach(([name,value]) => {
      const row = document.createElement("div");
      row.className = "category-row";

      const label = document.createElement("small");
      label.textContent = `${name} - ${money(value)}`;

      const track = document.createElement("div");
      track.className = "category-progress";

      const fill = document.createElement("span");
      fill.style.width = `${spent ? value/spent*100 : 0}%`;

      track.append(fill);
      row.append(label,track);
      container.append(row);
    });
}

// MAIN DASHBOARD

function render() {
  const month = $("month").value;
  const today = todayString();

  const items = data.expenses.filter(
    e => e.date.startsWith(month)
  );

  const spent = total(items);
  const budget = Number(data.budget) || 0;
  const remaining = budget-spent;
  const used = budget ? spent/budget*100 : 0;

  $("bigValue").textContent = money(spent);
  $("today").textContent = money(
    total(data.expenses.filter(e => e.date === today))
  );

  $("remaining").textContent = money(remaining);

  $("budgetBar").style.width = `${Math.min(used,100)}%`;
  $("budgetBar").style.background =
    used > 100 ? "#ff7777" : "#c2a0ff";

  $("status").textContent = !budget
    ? "Set a monthly budget to track your spending."
    : used > 100
      ? "You have crossed your monthly budget!"
      : `${used.toFixed(1)}% of your monthly budget used.`;

  // Category breakdown

  const categories = {};

  items.forEach(e => {
    categories[e.category] =
      (categories[e.category] || 0) + Number(e.amount);
  });

  $("categories").replaceChildren();

  Object.entries(categories)
    .sort((a,b) => b[1]-a[1])
    .forEach(([name,value]) => {
      const li = document.createElement("li");

      const info = document.createElement("span");
      info.className = "info";
      info.textContent = name;

      const amount = document.createElement("strong");
      amount.textContent =
        `${money(value)} (${spent ? (value/spent*100).toFixed(0) : 0}%)`;

      li.append(info,amount);
      $("categories").append(li);
    });

  if (!Object.keys(categories).length) {
    const li = document.createElement("li");
    li.textContent = "No category data available.";
    $("categories").append(li);
  }

  // Expense history

  $("list").replaceChildren();

  items.sort((a,b) => b.date.localeCompare(a.date));

  items.forEach(e => {
    const li = document.createElement("li");

    const info = document.createElement("div");
    info.className = "info";

    const title = document.createElement("strong");
    title.textContent = e.desc;

    const small = document.createElement("small");
    small.textContent = `${e.category} • ${e.date}`;

    info.append(title,small);

    const amount = document.createElement("strong");
    amount.textContent = money(e.amount);

    const del = document.createElement("button");
    del.className = "delete-btn";
    del.textContent = "Delete";

    del.addEventListener("click", () => {
      if (!confirm("Delete this expense?")) return;

      data.expenses = data.expenses.filter(
        x => x.id !== e.id
      );

      save();
      render();
    });

    li.append(info,amount,del);
    $("list").append(li);
  });

  if (!items.length) {
    const li = document.createElement("li");
    li.textContent = "No expenses for this month.";
    $("list").append(li);
  }

  renderWeekly(data.expenses);
  renderMonthly(items,budget);
}

// SAVE BUDGET

$("budgetForm").addEventListener("submit", e => {
  e.preventDefault();

  data.budget = Number($("budget").value);

  save();
  render();
});

// ADD EXPENSE

$("expenseForm").addEventListener("submit", e => {
  e.preventDefault();

  const desc = $("desc").value.trim();
  const amount = Number($("amount").value);
  const date = $("date").value;

  if (!desc || amount <= 0 || !date) return;

  data.expenses.push({
    id: crypto.randomUUID(),
    desc,
    amount,
    date,
    category: $("category").value
  });

  save();

  $("expenseForm").reset();
  $("date").value = todayString();

  $("month").value = date.slice(0,7);

  render();
});

// MONTH SELECTION

$("month").addEventListener("change", render);

// REPORT TABS

document.querySelectorAll(".tab").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(b =>
      b.classList.remove("active")
    );

    button.classList.add("active");

    $("weeklyReport").classList.toggle(
      "hidden", button.dataset.tab !== "weekly"
    );

    $("monthlyReport").classList.toggle(
      "hidden", button.dataset.tab !== "monthly"
    );
  });
});

// INITIALIZATION

if (currentUser && getUsers().some(u => u.email === currentUser)) {
  showApp();
} else {
  showAuth();
}
