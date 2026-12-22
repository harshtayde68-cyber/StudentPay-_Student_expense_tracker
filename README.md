#  StudentPay – Smart Student Expense Tracker

**Spend Smart. Save More.**

StudentPay is a student-friendly expense management web application inspired by PhonePe's purple fintech UI. It helps students track daily expenses, manage monthly budgets, and analyze their spending habits through weekly and monthly reports.

##  Features

- 🔐 **Login & Signup:** User registration and login interface.
- 💰 **Add Expenses:** Record expenses with descriptions, amounts, categories, and dates.
- 📊 **Weekly Reports:** Track spending from Monday to Sunday with a visual bar chart.
- 📅 **Monthly Reports:** View monthly spending and category-wise breakdowns.
- 🎯 **Budget Management:** Set a monthly budget and monitor remaining balance.
- 🗂️ **Category Tracking:** Organize expenses into Food, Travel, Books, Rent, Fun, and Other.
- 🗑️ **Delete Expenses:** Remove unwanted transactions.
- 💾 **Local Storage:** Save user and expense data in the browser.
- 📱 **Responsive Design:** Works on desktop, tablet, and mobile screens.

##  Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application functionality |
| LocalStorage | Persistent browser data |
| SessionStorage | Login session management |

##  Project Structure

```text
StudentPay/
│
├── index.html      # Main HTML structure
├── style.css       # Application styling
├── script.js       # Application logic
└── README.md       # Project documentation
```

##  Installation & Setup

**1. Clone the repository**

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

**2. Open the project folder**

```bash
cd StudentPay
```

**3. Open in VS Code**

```bash
code .
```

**4. Run the application**

- Install the Live Server extension in VS Code.
- Right-click `index.html`.
- Select **Open with Live Server**.
- Create an account and start tracking expenses.

##  How It Works

1. Register or log in to your account.
2. Set your monthly spending budget.
3. Add expenses with the amount, category, description, and date.
4. View your total spending and remaining budget.
5. Check weekly and monthly spending reports.
6. Analyze category-wise expenses to understand spending habits.

##  UI Design

StudentPay uses a modern purple fintech-inspired design.

| UI Element | Color |
|---|---|
| Primary Purple | `#5f259f` |
| Dark Purple | `#160b35` |
| Light Background | `#f5f0fa` |
| White Cards | `#ffffff` |
| Success Green | `#16a36a` |

##  Data Storage & Security

The current version uses browser LocalStorage to store account information and expense records, while SessionStorage maintains the login session.

**Note:** This is an academic frontend project. Authentication is not production-secure because passwords are stored in browser storage. A secure backend with Firebase Authentication or Supabase can be integrated in future versions.

##  Future Enhancements

- Firebase or Supabase integration.
- Secure user authentication.
- Cloud-based expense synchronization.
- Download monthly reports as PDF.
- Expense notifications and reminders.
- Interactive charts and advanced analytics.
- Export expense history to Excel.

## Project Objective

The main objective of StudentPay is to encourage students to develop better financial habits by providing a simple and organized way to record expenses, monitor budgets, and understand their spending patterns.

##  Author

**StudentPay – Smart Student Expense Tracker**

Developed as an academic web development project.

---

 If you find this project useful, consider giving the repository a star!

**StudentPay – Spend Smart. Save More.**