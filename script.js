let transactions = JSON.parse(localStorage.getItem("data")) || [];

const list = document.getElementById("list");
const balanceEl = document.getElementById("balance");

function saveData() {
  localStorage.setItem("data", JSON.stringify(transactions));
}

function addTransaction() {
  const desc = document.getElementById("desc").value;
  const amount = parseFloat(document.getElementById("amount").value);
  const category = document.getElementById("category").value;

  if (!desc || !amount) return alert("Enter valid data");

  const transaction = {
    id: Date.now(),
    desc,
    amount,
    category
  };

  transactions.push(transaction);
  saveData();
  updateUI();
}

function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveData();
  updateUI();
}

function updateUI() {
  list.innerHTML = "";

  let total = 0;

  transactions.forEach(t => {
    total += t.amount;

    const li = document.createElement("li");
    li.innerHTML = `
      ${t.desc} (${t.category}) - ₹${t.amount}
      <button onclick="deleteTransaction(${t.id})">❌</button>
    `;
    list.appendChild(li);
  });

  balanceEl.innerText = total;

  updateChart();
  checkBudget(total);
}

function updateChart() {
  const ctx = document.getElementById("chart");

  const categories = {};
  transactions.forEach(t => {
    categories[t.category] = (categories[t.category] || 0) + t.amount;
  });

  new Chart(ctx, {
    type: 'pie',
    data: {
      labels: Object.keys(categories),
      datasets: [{
        data: Object.values(categories)
      }]
    }
  });
}

function toggleMode() {
  document.body.classList.toggle("dark");
}

// Export CSV
function exportCSV() {
  let csv = "Description,Amount,Category\n";

  transactions.forEach(t => {
    csv += `${t.desc},${t.amount},${t.category}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "expenses.csv";
  a.click();
}

// Budget Alert
function checkBudget(total) {
  if (total > 5000) {
    alert("⚠️ Budget exceeded!");
  }
}

// Initial load
updateUI();