// WAFR - Financial Management System

const STORAGE_KEY = "wafr_data";

const defaultData = {
    income: 4500,
    expenses: 1200,
    savings: 450,
    transactions: [
        { name: "قهوة", amount: 18, type: "expense", category: "طعام", date: "اليوم" },
        { name: "مشتريات", amount: 120, type: "expense", category: "تسوق", date: "أمس" },
        { name: "مواصلات", amount: 35, type: "expense", category: "مواصلات", date: "أمس" },
        { name: "مطعم", amount: 65, type: "expense", category: "طعام", date: "قبل يومين" }
    ]
};

let data;

try {
    data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultData;
} catch (error) {
    data = defaultData;
}

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getBalance() {
    return data.income - data.expenses - data.savings;
}

// إضافة أزرار التحكم
const topbar = document.querySelector(".topbar");

const actions = document.createElement("div");
actions.style.display = "flex";
actions.style.gap = "10px";
actions.style.flexWrap = "wrap";

actions.innerHTML = `
    <button id="addIncome">+ إضافة دخل</button>
    <button id="addExpense">− إضافة مصروف</button>
`;

topbar.appendChild(actions);

const buttons = actions.querySelectorAll("button");

buttons.forEach(button => {
    button.style.cssText = `
        border: none;
        padding: 12px 18px;
        border-radius: 12px;
        background: #85BB65;
        color: #004D4D;
        font-weight: bold;
        cursor: pointer;
        font-size: 14px;
    `;
});

// إنشاء نافذة الإضافة
const modal = document.createElement("div");

modal.id = "wafrModal";

modal.style.cssText = `
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.55);
    z-index: 9999;
    justify-content: center;
    align-items: center;
    padding: 20px;
`;

modal.innerHTML = `
    <div style="
        background: white;
        padding: 28px;
        border-radius: 20px;
        width: 100%;
        max-width: 420px;
        color: #004D4D;
    ">

        <h2 id="modalTitle" style="margin-bottom:20px;">
            إضافة عملية
        </h2>

        <form id="transactionForm">

            <label>اسم العملية</label>
            <input id="transactionName" type="text"
                placeholder="مثال: قهوة أو مكافأة"
                required>

            <label>المبلغ (ريال)</label>
            <input id="transactionAmount" type="number"
                min="0.01" step="0.01"
                placeholder="0.00" required>

            <label>التصنيف</label>
            <select id="transactionCategory">
                <option value="طعام">طعام</option>
                <option value="مواصلات">مواصلات</option>
                <option value="تسوق">تسوق</option>
                <option value="فواتير">فواتير</option>
                <option value="راتب">راتب</option>
                <option value="مكافأة">مكافأة</option>
                <option value="أخرى">أخرى</option>
            </select>

            <div style="
                display:flex;
                gap:10px;
                margin-top:22px;
            ">
                <button type="submit" id="saveTransaction">
                    حفظ العملية
                </button>

                <button type="button" id="closeModal">
                    إلغاء
                </button>
            </div>

        </form>
    </div>
`;

document.body.appendChild(modal);

// تنسيق الخانات
modal.querySelectorAll("input, select").forEach(input => {
    input.style.cssText = `
        display: block;
        width: 100%;
        padding: 12px;
        margin: 9px 0 17px;
        border: 1px solid #ddd;
        border-radius: 10px;
        font-size: 15px;
    `;
});

modal.querySelectorAll("button").forEach(button => {
    button.style.cssText = `
        flex: 1;
        padding: 12px;
        border: none;
        border-radius: 10px;
        background: #85BB65;
        color: #004D4D;
        font-weight: bold;
        cursor: pointer;
    `;
});

let currentType = "expense";

// فتح النافذة
function openModal(type) {
    currentType = type;

    document.getElementById("modalTitle").textContent =
        type === "income" ? "إضافة دخل جديد" : "إضافة مصروف جديد";

    document.getElementById("transactionForm").reset();

    modal.style.display = "flex";
}

document.getElementById("addIncome").onclick = () => {
    openModal("income");
};

document.getElementById("addExpense").onclick = () => {
    openModal("expense");
};

document.getElementById("closeModal").onclick = () => {
    modal.style.display = "none";
};

// حفظ العملية
document.getElementById("transactionForm").onsubmit = function(event) {
    event.preventDefault();

    const name = document.getElementById("transactionName").value.trim();
    const amount = Number(document.getElementById("transactionAmount").value);
    const category = document.getElementById("transactionCategory").value;

    if (!name || !Number.isFinite(amount) || amount <= 0) {
        alert("تأكدي من إدخال اسم ومبلغ صحيح.");
        return;
    }

    if (currentType === "expense" && amount > getBalance()) {
        alert("المبلغ أكبر من رصيدك المتاح!");
        return;
    }

    if (currentType === "income") {
        data.income += amount;
    } else {
        data.expenses += amount;
    }

    data.transactions.unshift({
        name,
        amount,
        type: currentType,
        category,
        date: new Date().toLocaleDateString("ar-SA")
    });

    saveData();
    updateDashboard();

    modal.style.display = "none";
};

// تحديث لوحة التحكم
function updateDashboard() {
    const cards = document.querySelectorAll(".card");

    cards.forEach(card => {
        const title = card.querySelector("h3")?.textContent;
        const value = card.querySelector("strong");

        if (!value) return;

        if (title === "إجمالي الدخل") {
            value.textContent = data.income.toLocaleString("en-US") + " ر.س";
        }

        if (title === "إجمالي المصروفات") {
            value.textContent = data.expenses.toLocaleString("en-US") + " ر.س";
        }

        if (title === "المدخرات") {
            value.textContent = data.savings.toLocaleString("en-US") + " ر.س";
        }

        if (title === "نسبة الادخار") {
            value.textContent =
                (data.income > 0
                    ? (data.savings / data.income * 100).toFixed(1)
                    : 0) + "%";
        }
    });

    document.querySelector(".balance h1").textContent =
        getBalance().toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }) + " ر.س";

    updateTransactions();
}

// تحديث سجل العمليات

// تحديث سجل العمليات
function updateTransactions() {
    const section = document.querySelectorAll(".section")[1];

    section.innerHTML = `
        <h2>🧾 آخر العمليات</h2>
        <div id="transactionList"></div>
    `;

    const list = document.getElementById("transactionList");

    data.transactions.slice(0, 8).forEach((transaction, index) => {
        const item = document.createElement("div");
        item.className = "transaction";

        const icon = transaction.type === "income" ? "💰" : "🛍️";
        const sign = transaction.type === "income" ? "+" : "-";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const iconBox = document.createElement("div");
        iconBox.className = "transaction-icon";
        iconBox.textContent = icon;

        const details = document.createElement("div");

        const name = document.createElement("strong");
        name.textContent = transaction.name;

        const date = document.createElement("small");
        date.textContent = transaction.date;

        details.append(name, date);
        info.append(iconBox, details);

        const amount = document.createElement("div");
        amount.className = "amount";
        amount.textContent =
            sign + transaction.amount.toLocaleString("en-US") + " ر.س";

        amount.style.color =
            transaction.type === "income" ? "#36834A" : "#B45B50";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "حذف";
        deleteButton.style.cssText = `
            background: #f8e5e3;
            color: #B45B50;
            border: none;
            border-radius: 8px;
            padding: 8px 12px;
            cursor: pointer;
            margin-right: 10px;
        `;

        deleteButton.onclick = () => {
            const confirmed = confirm("هل تريدين حذف هذه العملية؟");

            if (!confirmed) return;

            if (transaction.type === "income") {
                data.income -= transaction.amount;
            } else {
                data.expenses -= transaction.amount;
            }

            data.transactions.splice(index, 1);

            saveData();
            updateDashboard();
        };

        item.append(info, amount, deleteButton);
        list.appendChild(item);
    });
}

// تشغيل التطبيق
saveData();
updateDashboard();
