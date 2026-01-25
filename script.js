// LOAD DATA
let totals = JSON.parse(localStorage.getItem("totals")) || {};
let logs = JSON.parse(localStorage.getItem("logs")) || {};
let selectedSource = null;

// TODAY DATE
function today() {
  return new Date().toISOString().split("T")[0];
}

// ADD OR UPDATE TOTAL AMOUNT
function addTotal() {
  let name = totalName.value.trim();
  let value = Number(totalValue.value);

  if (!name || !value) return;

  totals[name] = value;
  localStorage.setItem("totals", JSON.stringify(totals));

  totalName.value = "";
  totalValue.value = "";

  showTotals();
}

// SELECT TOTAL (wallet)
function selectSource(name, el) {
  selectedSource = name;

  document.querySelectorAll(".box.total")
    .forEach(b => b.classList.remove("active"));

  el.classList.add("active");
}

// SHOW TOTAL AMOUNTS
function showTotals() {
  let div = document.getElementById("totals");
  div.innerHTML = "";

  for (let key in totals) {
    let row = document.createElement("div");
    row.className = "box total";
    row.onclick = () => selectSource(key, row);

    let text = document.createElement("span");
    text.textContent = `${key}: ₹${totals[key]}`;

    let del = document.createElement("button");
    del.textContent = "❌";
    del.style.marginLeft = "10px";
    del.onclick = (e) => {
      e.stopPropagation();
      deleteTotal(key);
    };

    row.appendChild(text);
    row.appendChild(del);
    div.appendChild(row);
  }
}

// ADD DAILY ENTRY (AUTO-DEDUCT)
function addEntry() {
  let text = activity.value.trim();
  let amount = Number(amountInput.value);

  if (!text || !amount) return;

  if (!selectedSource) {
    alert("Tap a wallet (Bank / Purse) first");
    return;
  }

  if (totals[selectedSource] < amount) {
    alert("Insufficient balance");
    return;
  }

  // 🔥 AUTO-DEDUCT
  totals[selectedSource] -= amount;
  localStorage.setItem("totals", JSON.stringify(totals));

  let date = today();
  if (!logs[date]) logs[date] = [];

  logs[date].push({
    text,
    amount,
    source: selectedSource
  });

  localStorage.setItem("logs", JSON.stringify(logs));

  activity.value = "";
  amountInput.value = "";

  showTotals();
  showLogs();
  showTodayTotal();
  showMonthTotal();
}

// SHOW TODAY TOTAL
function showTodayTotal() {
  let date = today();
  let total = 0;

  if (logs[date]) {
    logs[date].forEach(e => total += e.amount);
  }

  document.getElementById("todayTotal").textContent =
    `Today spent: ₹${total}`;
}

// SHOW MONTH TOTAL
function showMonthTotal() {
  let now = new Date();
  let currentMonth = now.getMonth();
  let currentYear = now.getFullYear();
  let total = 0;

  for (let date in logs) {
    let d = new Date(date);
    if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
      logs[date].forEach(e => total += e.amount);
    }
  }

  document.getElementById("monthTotal").textContent =
    `This month spent: ₹${total}`;
}

// SHOW DAILY LOGS
function showLogs() {
  let div = document.getElementById("logs");
  div.innerHTML = "";

  let dates = Object.keys(logs).reverse();

  dates.forEach(date => {
    let dayBox = document.createElement("div");
    dayBox.className = "box";

    let title = document.createElement("h4");
    title.textContent = date;
    dayBox.appendChild(title);

    logs[date].forEach((e, index) => {
      let row = document.createElement("div");

      let text = document.createElement("span");
      let from = e.source ? ` (${e.source})` : "";
      text.textContent = `• ${e.text} – ₹${e.amount}${from}`;

      let del = document.createElement("button");
      del.textContent = "❌";
      del.style.marginLeft = "10px";
      del.onclick = () => deleteEntry(date, index);

      row.appendChild(text);
      row.appendChild(del);
      dayBox.appendChild(row);
    });

    div.appendChild(dayBox);
  });
}

// DELETE ENTRY
function deleteEntry(date, index) {
  logs[date].splice(index, 1);

  if (logs[date].length === 0) delete logs[date];

  localStorage.setItem("logs", JSON.stringify(logs));

  showLogs();
  showTodayTotal();
  showMonthTotal();
}

// DELETE TOTAL
function deleteTotal(name) {
  delete totals[name];
  localStorage.setItem("totals", JSON.stringify(totals));
  showTotals();
}

// INITIAL LOAD
showTotals();
showLogs();
showTodayTotal();
showMonthTotal();

