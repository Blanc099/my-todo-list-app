// Finansal Takip JS
let transactions = [];
const form = document.getElementById('finance-form');
const errorDiv = document.getElementById('form-error');
const tableBody = document.querySelector('#finance-table tbody');
const totalIncome = document.getElementById('total-income');
const totalExpense = document.getElementById('total-expense');
const balance = document.getElementById('balance');
let chart;

async function fetchTransactions() {
    const res = await fetch('/api/finance/list');
    const data = await res.json();
    if (data.success) {
        transactions = data.data;
    } else {
        transactions = [];
    }
}

function updateSummary() {
    let income = 0, expense = 0;
    transactions.forEach(tr => {
        const amount = parseFloat(tr.amount);
        if (tr.category === 'Gelir') income += amount;
        else if (tr.category === 'Gider') expense += amount;
    });
    totalIncome.textContent = `Toplam Gelir: ${income.toFixed(2)} TL`;
    totalExpense.textContent = `Toplam Gider: ${expense.toFixed(2)} TL`;
    balance.textContent = `Bakiye: ${(income - expense).toFixed(2)} TL`;
}

function updateTable() {
    tableBody.innerHTML = '';
    transactions.forEach((tr, idx) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${tr.date}</td>
            <td>${tr.description}</td>
            <td>${tr.category}</td>
            <td>${parseFloat(tr.amount).toFixed(2)}</td>
            <td>${tr.currency}</td>
            <td>${tr.institution || ''}</td>
            <td><button class="convert-btn" data-idx="${idx}">Dönüştür</button></td>
        `;
        tableBody.appendChild(row);
    });
}

function updateChart() {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    const gelir = transactions.filter(tr => tr.category === 'Gelir').length;
    const gider = transactions.filter(tr => tr.category === 'Gider').length;
    if (chart) chart.destroy();
    chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Gelir', 'Gider'],
            datasets: [{
                data: [gelir, gider],
                backgroundColor: ['#22c55e', '#ef4444']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

function validateForm(data) {
    if (!data.date || !data.description || !data.category || !data.amount || !data.currency) {
        return 'Tüm alanlar zorunludur.';
    }
    if (parseFloat(data.amount) <= 0) {
        return 'Tutar pozitif olmalı.';
    }
    return '';
}

form.addEventListener('submit', async function(e) {
    e.preventDefault();
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    errorDiv.textContent = '';
    try {
        const res = await fetch('/api/finance/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await res.json();
        if (!result.success) {
            errorDiv.textContent = result.error || 'Bir hata oluştu.';
            return;
        }
        form.reset();
        await refreshFinance();
    } catch (err) {
        errorDiv.textContent = 'Sunucu hatası.';
    }
});

async function refreshFinance() {
    await fetchTransactions();
    updateTable();
    updateSummary();
    updateChart();
}

tableBody.addEventListener('click', function(e) {
    if (e.target.classList.contains('convert-btn')) {
        const idx = e.target.getAttribute('data-idx');
        const tr = transactions[idx];
        // Basit örnek: 1 USD = 32 TL, 1 EUR = 35 TL
        let amountTL = parseFloat(tr.amount);
        if (tr.currency === 'USD') amountTL *= 32;
        if (tr.currency === 'EUR') amountTL *= 35;
        alert(`${tr.amount} ${tr.currency} ≈ ${amountTL.toFixed(2)} TL`);
    }
});

// Responsive ve ilk yükleme
document.addEventListener('DOMContentLoaded', async () => {
    await refreshFinance();
});