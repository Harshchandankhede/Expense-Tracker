let transactions = JSON.parse(localStorage.getItem('data')) || [];

const list = document.getElementById('list');
const balanceEl = document.getElementById('balance');
const entryCountEl = document.getElementById('entryCount');
const topCategoryEl = document.getElementById('topCategory');
const transactionPill = document.getElementById('transactionPill');
const budgetStatus = document.getElementById('budgetStatus');
const emptyState = document.getElementById('emptyState');
const themeToggle = document.getElementById('themeToggle');

let chartInstance;
let currentTheme = 'dark';

function saveData() {
  localStorage.setItem('data', JSON.stringify(transactions));
}

function clearInputs() {
  document.getElementById('desc').value = '';
  document.getElementById('amount').value = '';
  document.getElementById('category').selectedIndex = 0;
}

function addTransaction() {
  const desc = document.getElementById('desc').value.trim();
  const amount = parseFloat(document.getElementById('amount').value);
  const category = document.getElementById('category').value;

  if (!desc || Number.isNaN(amount) || amount <= 0) {
    alert('Please enter a valid description and amount greater than 0.');
    return;
  }

  const transaction = {
    id: Date.now(),
    desc,
    amount,
    category,
    date: new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  };

  transactions.unshift(transaction);
  saveData();
  clearInputs();
  updateUI();
}

function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveData();
  updateUI();
}

function getCategoryTotals() {
  return transactions.reduce((acc, transaction) => {
    acc[transaction.category] = (acc[transaction.category] || 0) + transaction.amount;
    return acc;
  }, {});
}

function updateStats(total, categories) {
  entryCountEl.textContent = transactions.length;
  balanceEl.textContent = total.toLocaleString('en-IN');
  transactionPill.textContent = `${transactions.length} record${transactions.length === 1 ? '' : 's'}`;

  const sorted = Object.entries(categories).sort((a, b) => b[1] - a[1]);
  topCategoryEl.textContent = sorted.length ? sorted[0][0] : '—';

  if (total > 5000) {
    budgetStatus.textContent = 'Budget exceeded — review spending';
    budgetStatus.style.color = 'var(--danger)';
  } else if (total > 3000) {
    budgetStatus.textContent = 'Spending is rising — stay mindful';
    budgetStatus.style.color = 'var(--warning)';
  } else {
    budgetStatus.textContent = 'Budget looks healthy';
    budgetStatus.style.color = 'var(--primary-2)';
  }
}

function updateUI() {
  list.innerHTML = '';

  let total = 0;
  transactions.forEach(t => {
    total += t.amount;

    const li = document.createElement('li');
    li.className = 'transaction-item';
    li.innerHTML = `
      <div>
        <div class="transaction-title">${t.desc}</div>
        <div class="transaction-meta">${t.category} • ${t.date}</div>
      </div>
      <div class="amount-badge">₹${t.amount.toLocaleString('en-IN')}</div>
      <button class="delete-btn" onclick="deleteTransaction(${t.id})" aria-label="Delete transaction">✕</button>
    `;
    list.appendChild(li);
  });

  const categories = getCategoryTotals();
  updateStats(total, categories);
  updateChart(categories);

  emptyState.classList.toggle('show', transactions.length === 0);
  checkBudget(total);
}

function updateChart(categories) {
  const ctx = document.getElementById('chart').getContext('2d');
  const labels = Object.keys(categories);
  const values = Object.values(categories);

  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels.length ? labels : ['No Data'],
      datasets: [{
        data: values.length ? values : [1],
        backgroundColor: values.length
          ? ['#6D5DFC', '#00C2A8', '#FFB84D', '#FF5C7A', '#5DA9FF', '#8B5CF6']
          : ['rgba(255,255,255,0.18)'],
        borderWidth: 0,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '68%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: getComputedStyle(document.body).getPropertyValue('--text'),
            padding: 18,
            usePointStyle: true,
            pointStyle: 'circle'
          }
        }
      }
    }
  });
}

function toggleMode() {
  document.body.classList.toggle('light');
  currentTheme = document.body.classList.contains('light') ? 'light' : 'dark';
  themeToggle.querySelector('.theme-icon').textContent = currentTheme === 'light' ? '☀️' : '🌙';
  updateUI();
}

function exportCSV() {
  let csv = 'Description,Amount,Category,Date\n';
  transactions.forEach(t => {
    csv += `${t.desc},${t.amount},${t.category},${t.date}\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'expenses.csv';
  a.click();
}

function checkBudget(total) {
  if (total > 5000 && transactions.length) {
    setTimeout(() => {
      alert('⚠️ Budget exceeded! Review your recent expenses.');
    }, 250);
  }
}

updateUI();