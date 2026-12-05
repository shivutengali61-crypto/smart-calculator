
const display = document.getElementById("display");
const previous = document.getElementById("previous");
const historyList = document.getElementById("history-list");

let current = "0";
let stored = null;
let operator = null;
let waitingForNumber = false;
let history = [];

function updateDisplay() {
  display.value = current;
}

function enterNumber(number) {
  if (current === "Error" || waitingForNumber) {
    current = number;
    waitingForNumber = false;
  } else {
    current = current === "0" ? number : current + number;
  }
  updateDisplay();
}

function chooseOperator(nextOperator) {
  if (current === "Error") return;

  if (operator && !waitingForNumber) {
    calculate();
  }

  stored = Number(current);
  operator = nextOperator;
  waitingForNumber = true;
  previous.textContent = `${stored} ${operator}`;
}

function calculate() {
  if (operator === null || stored === null || waitingForNumber) return;

  const first = stored;
  const second = Number(current);
  let result;

  switch (operator) {
    case "+":
      result = first + second;
      break;
    case "-":
      result = first - second;
      break;
    case "*":
      result = first * second;
      break;
    case "/":
      result = second === 0 ? "Error" : first / second;
      break;
  }

  if (result !== "Error") {
    result = Number(result.toPrecision(12));
  }

  const expression = `${first} ${operator} ${second}`;
  previous.textContent = expression;

  if (result !== "Error") {
    history.unshift(`${expression} = ${result}`);
    history = history.slice(0, 10);
    renderHistory();
  }

  current = String(result);
  stored = null;
  operator = null;
  waitingForNumber = true;
  updateDisplay();
}

function clearAll() {
  current = "0";
  stored = null;
  operator = null;
  waitingForNumber = false;
  previous.textContent = "";
  updateDisplay();
}

function deleteNumber() {
  if (current === "Error" || waitingForNumber) return;

  current = current.length > 1
    ? current.slice(0, -1)
    : "0";

  updateDisplay();
}

function addDecimal() {
  if (current === "Error" || waitingForNumber) {
    current = "0.";
    waitingForNumber = false;
  } else if (!current.includes(".")) {
    current += ".";
  }
  updateDisplay();
}

function percentage() {
  if (current === "Error") return;
  current = String(Number(current) / 100);
  updateDisplay();
}

function renderHistory() {
  historyList.innerHTML = "";

  history.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    historyList.appendChild(li);
  });
}

document.querySelector(".buttons").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.number !== undefined) {
    enterNumber(button.dataset.number);
  } else if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  } else {
    switch (button.dataset.action) {
      case "clear": clearAll(); break;
      case "delete": deleteNumber(); break;
      case "decimal": addDecimal(); break;
      case "percent": percentage(); break;
      case "calculate": calculate(); break;
    }
  }
});

document.addEventListener("keydown", event => {
  if (/^[0-9]$/.test(event.key)) enterNumber(event.key);
  else if (["+", "-", "*", "/"].includes(event.key)) chooseOperator(event.key);
  else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculate();
  }
  else if (event.key === "Backspace") deleteNumber();
  else if (event.key === "Escape") clearAll();
  else if (event.key === ".") addDecimal();
});

document.getElementById("clear-history").addEventListener("click", () => {
  history = [];
  renderHistory();
});

updateDisplay();
