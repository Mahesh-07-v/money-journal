// LOAD DATA
let totals = JSON.parse(localStorage.getItem("totals")) || {};
let logs = JSON.parse(localStorage.getItem("logs")) || {};

// TODAY DATE
function today() {
  return new Date().toISOString().split("T")[0];
}


// ADD OR UPDATE TOTAL AMOUNT
function addTotal() {
  let name = totalName.value;
  let value = totalValue.value;

  if (!name || !value) return;

  totals[name] = Number(value);
  localStorage.setItem("totals", JSON.stringify(totals));

  totalName.value = "";
  totalValue.value = "";

  showTotals();
}

// SHOW TOTAL AMOUNTS
function showTotals() {
  let div = document.getElementById("totals");
  div.innerHTML = "";

  for (let key in totals) {
    let row = document.createElement("div");
    row.className = "box";

    let text = document.createElement("span");
    text.textContent = `${key}: ₹${totals[key]}`;

    let del = document.createElement("button");
    del.textContent = "❌";
    del.style.marginLeft = "10px";
    del.onclick = () => deleteTotal(key);

    row.appendChild(text);
    row.appendChild(del);
    div.appendChild(row);
  }
}


// ADD DAILY ENTRY
function addEntry() {
  let text = activity.value;
  let amount = Number(amountInput.value);

  if (!text || !amount) return;

  let date = today();

  if (!logs[date]) logs[date] = [];

  logs[date].push({ text, amount });
  localStorage.setItem("logs", JSON.stringify(logs));

  activity.value = "";
  amountInput.value = "";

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

function showMonthTotal() {
  let now = new Date();
  let currentMonth = now.getMonth();
  let currentYear = now.getFullYear();
  let total = 0;

  for (let date in logs) {
    let d = new Date(date); // NOW this works correctly

    if (
      d.getMonth() === currentMonth &&
      d.getFullYear() === currentYear
    ) {
      logs[date].forEach(e => total += e.amount);
    }
  }

  document.getElementById("monthTotal").textContent =
    `This month spent: ₹${total}`;
}



// SHOW DAILY LOGS (LATEST FIRST)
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
      text.textContent = `• ${e.text} – ₹${e.amount}`;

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
function deleteEntry(date, index) {
  logs[date].splice(index, 1);

  // If no entries left for the day, remove the date
  if (logs[date].length === 0) {
    delete logs[date];
  }

  localStorage.setItem("logs", JSON.stringify(logs));

  showLogs();
  showTodayTotal();
  showMonthTotal();

}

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

