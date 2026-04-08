// DOM Elements
const balance = document.getElementById('total-balance');
const income = document.getElementById('total-income');
const expense = document.getElementById('total-expense');
const list = document.getElementById('transaction-list');
const form = document.getElementById('transaction-form');
const text = document.getElementById('text');
const amount = document.getElementById('amount');
const clearAllBtn = document.getElementById('clear-all');

// Check chart canvas
const ctx = document.getElementById('expenseChart');
let expenseChart;

// Get transactions from local storage
const localStorageTransactions = JSON.parse(localStorage.getItem('transactions'));

let transactions = localStorage.getItem('transactions') !== null ? localStorageTransactions : [];

// Initialize Chart
function initChart() {
    if (!ctx) return;
    
    // Set default Chart.js styling for dark theme
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font.family = "'Inter', sans-serif";

    expenseChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Income', 'Expense'],
            datasets: [{
                data: [0, 0],
                backgroundColor: [
                    '#10b981', // Emerald for Income
                    '#ef4444'  // Red for Expense
                ],
                hoverBackgroundColor: [
                    '#059669', // Darker emerald
                    '#dc2626'  // Darker red
                ],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '75%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(30, 41, 59, 0.9)',
                    titleColor: '#f8fafc',
                    bodyColor: '#f8fafc',
                    padding: 12,
                    cornerRadius: 8,
                    displayColors: true
                }
            }
        }
    });
}

// Update Chart Data
function updateChartData() {
    if(!expenseChart) return;

    const amounts = transactions.map(transaction => transaction.amount);
    
    const incomeTotal = amounts
        .filter(item => item > 0)
        .reduce((acc, item) => (acc += item), 0)
        .toFixed(2);
        
    const expenseTotal = (amounts
        .filter(item => item < 0)
        .reduce((acc, item) => (acc += item), 0) * -1)
        .toFixed(2);

    expenseChart.data.datasets[0].data = [incomeTotal, expenseTotal];
    expenseChart.update();
}

// Add transaction
function addTransaction(e) {
    e.preventDefault();

    if (text.value.trim() === '' || amount.value.trim() === '') {
        alert('Please add a description and amount');
        return;
    }

    const currentAmount = +amount.value;

    const transaction = {
        id: generateID(),
        text: text.value,
        amount: currentAmount,
        date: new Date().toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        })
    };

    transactions.push(transaction);

    addTransactionDOM(transaction);
    updateValues();
    updateChartData();
    updateLocalStorage();

    text.value = '';
    amount.value = '';
}

// Generate random ID
function generateID() {
    return Math.floor(Math.random() * 100000000);
}

// Format currency
function formatCurrency(num) {
    return '$' + Math.abs(num).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
}

// Add transactions to DOM list
function addTransactionDOM(transaction) {
    // Get sign
    const sign = transaction.amount < 0 ? '-' : '+';
    const type = transaction.amount < 0 ? 'minus' : 'plus';

    const item = document.createElement('li');
    item.classList.add('transaction-item', type);

    item.innerHTML = `
        <div class="t-info">
            <span class="t-desc">${transaction.text}</span>
            <span class="t-date">${transaction.date}</span>
        </div>
        <span class="t-amount">${sign}${formatCurrency(transaction.amount)}</span>
        <button class="delete-btn" onclick="removeTransaction(${transaction.id})"><i class="fa-solid fa-trash"></i></button>
    `;

    list.appendChild(item);
}

// Update the balance, income and expense
function updateValues() {
    const amounts = transactions.map(transaction => transaction.amount);

    const total = amounts.reduce((acc, item) => (acc += item), 0).toFixed(2);

    const incomeTotal = amounts
        .filter(item => item > 0)
        .reduce((acc, item) => (acc += item), 0)
        .toFixed(2);

    const expenseTotal = (amounts
        .filter(item => item < 0)
        .reduce((acc, item) => (acc += item), 0) * -1
    ).toFixed(2);

    // Update DOM
    balance.innerText = `${total < 0 ? '-' : ''}${formatCurrency(total)}`;
    income.innerText = `${formatCurrency(incomeTotal)}`;
    expense.innerText = `${formatCurrency(expenseTotal)}`;
    
    // Add color logic to total balance
    if(total < 0) {
        balance.style.color = '#ef4444';
    } else if (total > 0) {
        balance.style.color = '#10b981';
    } else {
        balance.style.color = '#f8fafc';
    }
}

// Remove transaction by ID
function removeTransaction(id) {
    transactions = transactions.filter(transaction => transaction.id !== id);

    updateLocalStorage();
    init();
}

// Clear all transactions
function clearAll() {
    if(transactions.length === 0) return;
    
    if(confirm('Are you sure you want to clear all transactions?')) {
        transactions = [];
        updateLocalStorage();
        init();
    }
}

// Update local storage transactions
function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Check Empty state
function checkEmptyState() {
    if (transactions.length === 0) {
        list.innerHTML = '<div class="empty-state">No transactions yet. Add one above!</div>';
    }
}

// Init app
function init() {
    list.innerHTML = '';

    if (transactions.length > 0) {
        transactions.forEach(addTransactionDOM);
    } else {
        checkEmptyState();
    }
    
    updateValues();
    updateChartData();
}

// Event listeners
form.addEventListener('submit', addTransaction);
clearAllBtn.addEventListener('click', clearAll);

// Init on DOM load
document.addEventListener('DOMContentLoaded', () => {
    initChart();
    init();
});
