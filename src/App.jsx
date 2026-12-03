
import { useState, useEffect } from "react";
import "./App.css";

const money = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

const initialTransactions = [];
function App() {
  const [wallets, setWallets] = useState(() => {
  const savedWallets = localStorage.getItem("cherie-wallets");

  return savedWallets
    ? { GoPay: 0, ShopeePay: 0, Cash: 0, ...JSON.parse(savedWallets) }
    : { GoPay: 0, ShopeePay: 0, Cash: 0 };
});
const [transactions, setTransactions] = useState(() => {
  const savedTransactions = localStorage.getItem("cherie-transactions");

  return savedTransactions
    ? JSON.parse(savedTransactions)
    : initialTransactions;
});
  useEffect(() => {
  localStorage.setItem("cherie-wallets", JSON.stringify(wallets));
}, [wallets]);

useEffect(() => {
  localStorage.setItem("cherie-transactions", JSON.stringify(transactions));
}, [transactions]);
const [goals, setGoals] = useState(() => {
  const savedGoals = localStorage.getItem("cherie-goals");
  return savedGoals ? JSON.parse(savedGoals) : [];
});
const [diaryEntries, setDiaryEntries] = useState(() => {
  const savedDiary = localStorage.getItem("cherie-diary");
  return savedDiary ? JSON.parse(savedDiary) : [];
});

const [diaryText, setDiaryText] = useState("");
useEffect(() => {
  localStorage.setItem("cherie-goals", JSON.stringify(goals));
}, [goals]);
useEffect(() => {
  localStorage.setItem(
    "cherie-diary",
    JSON.stringify(diaryEntries)
  );
}, [diaryEntries]);
  const [showForm, setShowForm] = useState(false);
  const [activePage, setActivePage] = useState("Overview");
  const [form, setForm] = useState({
    name: "",
    amount: "",
    type: "expense",
    wallet: "GoPay",
    category: "Food",
  });
  const [goalForm, setGoalForm] = useState({
  name: "",
  target: "",
  saved: "",
});
const [showGoalForm, setShowGoalForm] = useState(false);
const [savingGoalId, setSavingGoalId] = useState(null);
const [editingGoalId, setEditingGoalId] = useState(null);
const [editGoalForm, setEditGoalForm] = useState({
  name: "",
  target: "",
});
const [savingAmount, setSavingAmount] = useState("");
 const totalBalance =
  wallets.GoPay + wallets.ShopeePay + wallets.Cash;
  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);
  const totalExpense = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  function addTransaction(event) {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!form.name.trim() || !amount || amount <= 0) return;

    const newTransaction = {
      ...form,
      id: Date.now(),
      amount,
      date: "Just now",
    };

    setTransactions((previous) => [newTransaction, ...previous]);
    setWallets((previous) => ({
      ...previous,
      [form.wallet]:
        previous[form.wallet] +
        (form.type === "income" ? amount : -amount),
    }));
    setForm({
      name: "",
      amount: "",
      type: "expense",
      wallet: "GoPay",
      category: "Food",
    });
    setShowForm(false);
  }
function deleteTransaction(id) {
  const transactionToDelete = transactions.find(
    (item) => item.id === id
  );

  if (!transactionToDelete) return;

  const adjustment =
    transactionToDelete.type === "income"
      ? -transactionToDelete.amount
      : transactionToDelete.amount;

  setWallets((previous) => ({
    ...previous,
    [transactionToDelete.wallet]:
      previous[transactionToDelete.wallet] + adjustment,
  }));

  setTransactions((previous) =>
    previous.filter((item) => item.id !== id)
  );
}
function addGoal(event) {
  event.preventDefault();

  const target = Number(goalForm.target);
  const saved = Number(goalForm.saved) || 0;

  if (!goalForm.name.trim() || !target || target <= 0) return;
  if (saved < 0) return;

  const newGoal = {
    id: Date.now(),
    name: goalForm.name.trim(),
    target,
    saved,
  };

  setGoals((previous) => [...previous, newGoal]);

  setGoalForm({
    name: "",
    target: "",
    saved: "",
  });

  setShowGoalForm(false);
}
function addToGoal(id, amount) {
  const value = Number(amount);

  if (!value || value <= 0) return;

  setGoals((previous) =>
    previous.map((goal) =>
      goal.id === id
        ? {
            ...goal,
            saved: Math.min(goal.saved + value, goal.target),
          }
        : goal
    )
  );
}

function deleteGoal(id) {
  setGoals((previous) =>
    previous.filter((goal) => goal.id !== id)
  );
}

function startEditGoal(goal) {
  setEditingGoalId(goal.id);
  setEditGoalForm({
    name: goal.name,
    target: String(goal.target),
  });
}

function saveGoalEdit(id) {
  const target = Number(editGoalForm.target);

  if (!editGoalForm.name.trim() || !target || target <= 0) return;

  setGoals((previous) =>
    previous.map((goal) =>
      goal.id === id
        ? {
            ...goal,
            name: editGoalForm.name.trim(),
            target,
            saved: Math.min(goal.saved, target),
          }
        : goal
    )
  );

  setEditingGoalId(null);
}
function addDiaryEntry(event) {
  event.preventDefault();

  if (!diaryText.trim()) return;

  const newEntry = {
    id: Date.now(),
    text: diaryText.trim(),
    date: new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  };

  setDiaryEntries((previous) => [newEntry, ...previous]);
  setDiaryText("");
}

function deleteDiaryEntry(id) {
  setDiaryEntries((previous) =>
    previous.filter((entry) => entry.id !== id)
  );
}

  const navItems = [
    ["Overview", "⌂"],
    ["Transactions", "↗"],
    ["My wallets", "▣"],
    ["Savings goals", "♡"],
    ["Dear diary", "✎"],
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-flower">✿</span>
          <span>cherie<span className="brand-dot">.</span></span>
        </div>
        <p className="side-caption">YOUR LITTLE MONEY SPACE</p>

        <div className="nav-label">MENU</div>
        <nav>
          {navItems.map(([label, symbol]) => (
            <button
              key={label}
              className={`nav-item ${activePage === label ? "active" : ""}`}
              onClick={() => setActivePage(label)}
            >
              <span className="nav-icon">{symbol}</span>
              {label}
            </button>
          ))}
        </nav>

        <div className="sidebar-note">
          <span>♡</span>
          <p>A little progress<br />is still progress.</p>
          <small>be gentle with yourself</small>
        </div>

        <div className="profile">
          <div className="avatar">C</div>
          <div>
            <strong>My little space</strong>
            <small>Personal account</small>
          </div>
          <span className="profile-dots">···</span>
        </div>
      </aside>

      
<main className="main-content">
  <header className="topbar">
    <div>
      <span className="eyebrow">YOUR LITTLE MONEY SPACE</span>
      <h1>
        {activePage === "Overview"
          ? "A lovely day to begin ♡"
          : activePage}
      </h1>
      <p className="welcome-text">
        A little care for your money, a little love for yourself.
      </p>
    </div>
    <button className="add-button" onClick={() => setShowForm(true)}>
      <span>＋</span> Add transaction
    </button>
  </header>

  {activePage === "Overview" && (
    <>
      <section className="balance-card">
        <div className="balance-top">
          <span className="card-label">TOTAL BALANCE</span>
          <span className="sparkle">✧</span>
        </div>
        <h2>{money(totalBalance)}</h2>
        <p>Your money, thoughtfully managed.</p>
        <div className="balance-decoration">♡</div>
        <div className="balance-footer">
          <span>✿ cherie. personal finance</span>
          <span>12 / 2026</span>
        </div>
      </section>

      <section className="summary-grid">
        <article className="summary-card">
          <div className="summary-heading">
            <span className="summary-icon income-icon">↗</span>
            <span className="summary-label">TOTAL INCOME</span>
          </div>
          <strong>{money(totalIncome)}</strong>
          <small>Money coming in</small>
        </article>

        <article className="summary-card">
          <div className="summary-heading">
            <span className="summary-icon expense-icon">↙</span>
            <span className="summary-label">TOTAL EXPENSES</span>
          </div>
          <strong>{money(totalExpense)}</strong>
          <small>Money going out</small>
        </article>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">WHERE YOUR MONEY LIVES</span>
            <h3>My little wallets</h3>
          </div>
          <span className="view-label">2 wallets ♡</span>
        </div>

        <div className="wallet-grid">
          <article className="wallet-card gopay">
            <div className="wallet-top">
              <span className="wallet-symbol">G</span>
              <span className="wallet-type">E-WALLET</span>
            </div>
            <h4>GoPay</h4>
            <strong>{money(wallets.GoPay)}</strong>
            <span className="wallet-bottom">♡ Everyday spending</span>
          </article>

          <article className="wallet-card shopee">
            <div className="wallet-top">
              <span className="wallet-symbol">S</span>
              <span className="wallet-type">E-WALLET</span>
            </div>
            <h4>ShopeePay</h4>
            <strong>{money(wallets.ShopeePay)}</strong>
            <span className="wallet-bottom">♡ Shopping & more</span>
          </article>
                    <article className="wallet-card cash">
            <div className="wallet-top">
              <span className="wallet-symbol">♡</span>
              <span className="wallet-type">CASH</span>
            </div>
            <h4>Cash</h4>
            <strong>{money(wallets.Cash)}</strong>
            <span className="wallet-bottom">♡ Everyday cash</span>
          </article>
        </div>
      </section>

      <section className="section-block transactions-panel">
        <div className="section-heading">
          <div>
            <span className="eyebrow">A LITTLE MONEY JOURNAL</span>
            <h3>Recent transactions</h3>
          </div>
          <span className="view-label">Latest ♡</span>
        </div>

        <div className="transaction-list">
          {transactions.length === 0 ? (
            <p>No transactions yet. Start your little money journey ♡</p>
          ) : (
            transactions.slice(0, 5).map((item) => (
              <div className="transaction-row" key={item.id}>
                <div className={`transaction-icon ${item.type}`}>
                  {item.type === "income" ? "↗" : "↙"}
                </div>
                <div className="transaction-info">
                  <strong>{item.name}</strong>
                  <small>{item.category} · {item.wallet}</small>
                </div>
                <div className="transaction-amount">
                  <strong className={item.type}>
                    {item.type === "income" ? "+" : "−"}
                    {money(item.amount)}
                  </strong>
                  <small>{item.date}</small>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </>
  )}

  {activePage === "Transactions" && (
    <section className="section-block transactions-panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow">YOUR MONEY JOURNAL</span>
          <h3>All transactions ♡</h3>
        </div>
        <span className="view-label">
          {transactions.length} records
        </span>
      </div>

      <div className="transaction-list">
        {transactions.length === 0 ? (
          <p>No transactions yet. Add your first transaction ♡</p>
        ) : (
          transactions.map((item) => (
            <div className="transaction-row" key={item.id}>
              <div className={`transaction-icon ${item.type}`}>
                {item.type === "income" ? "↗" : "↙"}
              </div>
              <div className="transaction-info">
                <strong>{item.name}</strong>
                <small>{item.category} · {item.wallet}</small>
              </div>
              <div className="transaction-amount">
                <strong className={item.type}>
                  {item.type === "income" ? "+" : "−"}
                  {money(item.amount)}
                </strong>
                <small>{item.date}</small>
              </div>
              <button
  type="button"
  className="delete-transaction"
  onClick={() => deleteTransaction(item.id)}
>
  ×
</button>
            </div>
          ))
        )}
      </div>
    </section>
  )}

  {activePage === "My wallets" && (
    <section className="section-block">
      <span className="eyebrow">YOUR MONEY, YOUR SPACE</span>
      <h3>My little wallets ♡</h3>
      <div className="wallet-grid">
        <article className="wallet-card gopay">
          <div className="wallet-top">
            <span className="wallet-symbol">G</span>
            <span className="wallet-type">E-WALLET</span>
          </div>
          <h4>GoPay</h4>
          <strong>{money(wallets.GoPay)}</strong>
          <span className="wallet-bottom">♡ Everyday spending</span>
        </article>
        <article className="wallet-card shopee">
          <div className="wallet-top">
            <span className="wallet-symbol">S</span>
            <span className="wallet-type">E-WALLET</span>
          </div>
          <h4>ShopeePay</h4>
          <strong>{money(wallets.ShopeePay)}</strong>
          <span className="wallet-bottom">♡ Shopping & more</span>
        </article>
        <article className="wallet-card cash">
  <div className="wallet-top">
    <span className="wallet-symbol">♡</span>
    <span className="wallet-type">CASH</span>
  </div>
  <h4>Cash</h4>
  <strong>{money(wallets.Cash)}</strong>
  <span className="wallet-bottom">♡ Everyday cash</span>
</article>
      </div>
    </section>
  )}

 {activePage === "Savings goals" && (
  <section className="section-block savings-panel">
    <div className="section-heading">
      <div>
        <span className="eyebrow">SOMETHING TO LOOK FORWARD TO</span>
        <h3>Little by little ♡</h3>
      </div>
      <button
        className="add-button"
        onClick={() => setShowGoalForm(!showGoalForm)}
      >
        ＋ Add goal
      </button>
    </div>

    {showGoalForm && (
      <form className="goal-form" onSubmit={addGoal}>
        <h3>Create a little dream ♡</h3>

        <input
          type="text"
          placeholder="Goal name"
          value={goalForm.name}
          onChange={(e) =>
            setGoalForm({ ...goalForm, name: e.target.value })
          }
          required
        />

        <input
          type="number"
          placeholder="Target amount (Rp)"
          value={goalForm.target}
          onChange={(e) =>
            setGoalForm({ ...goalForm, target: e.target.value })
          }
          min="1"
          required
        />

        <input
          type="number"
          placeholder="Already saved (Rp)"
          value={goalForm.saved}
          onChange={(e) =>
            setGoalForm({ ...goalForm, saved: e.target.value })
          }
          min="0"
        />

        <button type="submit" className="add-button">
          Save my goal ♡
        </button>
      </form>
    )}

    {goals.length === 0 ? (
      <div className="empty-state">
        <div className="savings-illustration">୨୧</div>
        <h3>No goals yet ♡</h3>
        <p>Every little dream deserves a place to grow.</p>
      </div>
    ) : (
      <div className="goals-grid">
        {goals.map((goal) => {
          const progress = Math.min(
            100,
            (goal.saved / goal.target) * 100
          );

          return (
            <article className="goal-card" key={goal.id}>
              <div className="goal-card-top">
  <span className="savings-illustration">୨୧</span>

  <div>
    <button
      className="add-button"
      onClick={() => startEditGoal(goal)}
    >
      Edit
    </button>

    <button
      className="delete-transaction"
      onClick={() => deleteGoal(goal.id)}
    >
      ×
    </button>
  </div>
</div>
{editingGoalId === goal.id && (
  <form
    className="goal-form"
    onSubmit={(e) => {
      e.preventDefault();
      saveGoalEdit(goal.id);
    }}
  >
    <h4>Edit your little dream ♡</h4>

    <input
      type="text"
      placeholder="Goal name"
      value={editGoalForm.name}
      onChange={(e) =>
        setEditGoalForm({
          ...editGoalForm,
          name: e.target.value,
        })
      }
      required
    />

    <input
      type="number"
      placeholder="Target amount (Rp)"
      min="1"
      value={editGoalForm.target}
      onChange={(e) =>
        setEditGoalForm({
          ...editGoalForm,
          target: e.target.value,
        })
      }
      required
    />

    <button type="submit" className="add-button">
      Save changes ♡
    </button>

    <button
      type="button"
      className="delete-transaction"
      onClick={() => setEditingGoalId(null)}
    >
      Cancel
    </button>
  </form>
)}
              <h3>{goal.name}</h3>

              <strong className="savings-amount">
                {money(goal.saved)}
              </strong>

              <small className="savings-caption">
                of {money(goal.target)}
              </small>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <p className="progress-caption">
                {progress.toFixed(0)}% completed ♡
              </p>

              <small>
                Remaining: {money(Math.max(0, goal.target - goal.saved))}
              </small>

              {goal.saved >= goal.target && (
                <p>Dream achieved! ♡</p>
              )}

              <button
                className="add-button"
                onClick={() => {
                  setSavingGoalId(goal.id);
                  setSavingAmount("");
                }}
              >
                ＋ Add savings
              </button>

              {savingGoalId === goal.id && (
                <div className="saving-input">
                  <input
                    type="number"
                    placeholder="Amount (Rp)"
                    min="1"
                    value={savingAmount}
                    onChange={(e) => setSavingAmount(e.target.value)}
                  />

                  <button
                    className="add-button"
                    onClick={() => {
                      addToGoal(goal.id, savingAmount);
                      setSavingGoalId(null);
                      setSavingAmount("");
                    }}
                  >
                    Save ♡
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    )}
  </section>
)}
 
{activePage === "Dear diary" && (
  <section className="section-block diary-page">
    <span className="eyebrow">A QUIET CORNER FOR YOU</span>
    <h3>Dear, my finances ♡</h3>

    <div className="diary-welcome">
      <div className="savings-illustration">୨୧</div>
      <h3>Every little thought matters.</h3>
      <p>
        A little space to reflect, write, and remember
        your financial journey.
      </p>
    </div>

    <form className="diary-form" onSubmit={addDiaryEntry}>
      <h3>Write your little thoughts 💌</h3>

      <textarea
        placeholder="Today, I learned that..."
        value={diaryText}
        onChange={(e) => setDiaryText(e.target.value)}
        rows="5"
        required
      />

      <button type="submit" className="add-button">
        Save my diary ♡
      </button>
    </form>

    <div className="diary-entries">
      <h3>My little memories</h3>

      {diaryEntries.length === 0 ? (
        <div className="empty-state">
          <div className="savings-illustration">♡</div>
          <p>Your diary is waiting for its first story.</p>
        </div>
      ) : (
        diaryEntries.map((entry) => (
          <article className="diary-card" key={entry.id}>
            <div className="diary-card-top">
              <small>{entry.date}</small>
              <button
                type="button"
                className="delete-transaction"
                onClick={() => deleteDiaryEntry(entry.id)}
              >
                ×
              </button>
            </div>

            <p>{entry.text}</p>
          </article>
        ))
      )}
    </div>
  </section>
)}


  <footer className="footer-note">
    Made with a little love & lots of intention <span>♡</span>
  </footer>
</main>


      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <form className="transaction-modal" onSubmit={addTransaction} onClick={(event) => event.stopPropagation()}>
            <button type="button" className="close-modal" onClick={() => setShowForm(false)}>×</button>
            <span className="eyebrow">A LITTLE UPDATE</span>
            <h2>Add a transaction ♡</h2>
            <label>Transaction name</label>
            <input
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="e.g. Lunch with friends"
              required
            />
            <label>Amount (IDR)</label>
            <input
              type="number"
              min="1"
              value={form.amount}
              onChange={(event) => setForm({ ...form, amount: event.target.value })}
              placeholder="e.g. 25000"
              required
            />
            <label>Type</label>
            <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            <label>Wallet</label>
            <select value={form.wallet} onChange={(event) => setForm({ ...form, wallet: event.target.value })}>
              <option value="GoPay">GoPay</option>
              <option value="ShopeePay">ShopeePay</option>
              <option value="Cash">Cash</option>
            </select>
            <label>Category</label>
            <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
              <option>Food</option>
              <option>Education</option>
              <option>Shopping</option>
              <option>Transport</option>
              <option>Allowance</option>
              <option>Gift</option>
              <option>Other</option>
            </select>
            <button className="add-button modal-submit" type="submit">Save transaction ♡</button>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
