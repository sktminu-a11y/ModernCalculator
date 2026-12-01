
const currentOperandElement = document.getElementById("current-operand");
const previousOperandElement = document.getElementById("previous-operand");

const numberButtons = document.querySelectorAll("[data-number]");
const operationButtons = document.querySelectorAll("[data-operation]");
const actionButtons = document.querySelectorAll("[data-action]");

let expression = "";
let justCalculated = false;
let errorState = false;

// Update calculator display
function updateDisplay() {
    currentOperandElement.textContent = expression || "0";
}

// Add number to expression
function appendNumber(number) {
    if (errorState) clearCalculator();

    if (justCalculated) {
        expression = "";
        justCalculated = false;
    }

    const match = expression.match(/(-?\d*\.?\d+)$/);

    if (match) {
        if (match[0].length >= 15) return;
    }

    expression += number;
    updateDisplay();
}

// Add decimal
function appendDecimal() {
    if (errorState) clearCalculator();

    if (justCalculated) {
        expression = "";
        justCalculated = false;
    }

    const match = expression.match(/(\d*\.?\d+)$/);

    if (match && match[0].includes(".")) return;

    if (expression === "" || /[+\-×÷]$/.test(expression)) {
        expression += "0.";
    } else {
        expression += ".";
    }

    updateDisplay();
}

// Add mathematical operator
function appendOperator(operator) {
    if (errorState) clearCalculator();

    if (expression === "" && operator !== "−") return;

    justCalculated = false;

    if (/[+×÷−]$/.test(expression)) {
        if (operator === "−" && !expression.endsWith("−")) {
            expression += operator;
        } else {
            expression = expression.slice(0, -1) + operator;
        }
    } else {
        expression += operator;
    }

    updateDisplay();
}

// Clear everything
function clearCalculator() {
    expression = "";
    previousOperandElement.textContent = "";
    errorState = false;
    justCalculated = false;
    updateDisplay();
}

// Delete last character
function deleteNumber() {
    if (errorState) {
        clearCalculator();
        return;
    }

    if (justCalculated) {
        expression = "";
        justCalculated = false;
    } else {
        expression = expression.slice(0, -1);
    }

    updateDisplay();
}

// Positive / Negative toggle
function toggleSign() {
    if (!expression || errorState) return;

    if (justCalculated) justCalculated = false;

    const match = expression.match(/(\d*\.?\d+)$/);

    if (!match) return;

    const start = match.index;
    const value = match[0];

    const previous = expression.slice(0, start);

    if (previous.endsWith("−")) {
        expression = previous.slice(0, -1) + value;
    } else {
        expression = previous + "−" + value;
    }

    updateDisplay();
}

// Percentage calculation
function calculatePercentage() {
    if (!expression || errorState) return;

    const match = expression.match(/(\d*\.?\d+)$/);

    if (!match) return;

    const value = Number(match[0]) / 100;

    expression =
        expression.slice(0, match.index) +
        formatNumber(value);

    justCalculated = false;
    updateDisplay();
}

// Format numbers
function formatNumber(number) {
    if (!Number.isFinite(number)) {
        throw new Error("Invalid calculation");
    }

    return Number(parseFloat(number.toPrecision(12))).toString();
}

// Safely evaluate mathematical expression
function evaluateExpression(input) {

    const tokens = input.match(
        /(?:^|(?<=[+×÷−]))-?(?:\d+\.?\d*|\.\d+)|[+×÷−]/g
    );

    if (!tokens) throw new Error("Invalid expression");

    const cleaned = input.replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/");

    // Tokenize numbers and operators
    const parts = cleaned.match(
        /(?:^|(?<=[+*/-]))-?(?:\d+\.?\d*|\.\d+)|[+*/-]/g
    );

    if (!parts) throw new Error("Invalid expression");

    const values = [];
    const operators = [];

    let i = 0;

    while (i < parts.length) {
        const part = parts[i];

        if (["+", "-", "*", "/"].includes(part)) {
            operators.push(part);
        } else {
            const number = Number(part);

            if (!Number.isFinite(number)) {
                throw new Error("Invalid number");
            }

            values.push(number);
        }

        i++;
    }

    if (values.length !== operators.length + 1) {
        throw new Error("Incomplete expression");
    }

    // Handle multiplication and division first
    for (let j = 0; j < operators.length; j++) {

        if (operators[j] === "*" || operators[j] === "/") {

            const left = values[j];
            const right = values[j + 1];

            if (operators[j] === "/" && right === 0) {
                throw new Error("Cannot divide by zero");
            }

            const result = operators[j] === "*"
                ? left * right
                : left / right;

            values.splice(j, 2, result);
            operators.splice(j, 1);
            j--;
        }
    }

    // Handle addition and subtraction
    let result = values[0];

    for (let j = 0; j < operators.length; j++) {
        if (operators[j] === "+") {
            result += values[j + 1];
        } else {
            result -= values[j + 1];
        }
    }

    return result;
}

// Calculate final result
function calculate() {
    if (!expression || errorState) return;

    try {
        const originalExpression = expression;

        if (/[+×÷−.]$/.test(expression)) {
            throw new Error("Incomplete expression");
        }

        const result = evaluateExpression(expression);

        previousOperandElement.textContent = originalExpression + " =";

        expression = formatNumber(result);

        justCalculated = true;
        updateDisplay();

    } catch (error) {
        currentOperandElement.textContent = error.message === "Cannot divide by zero"
            ? "Cannot divide by zero"
            : "Error";

        expression = "";
        previousOperandElement.textContent = "";
        errorState = true;
    }
}

// Number button events
numberButtons.forEach(button => {
    button.addEventListener("click", () => {
        appendNumber(button.dataset.number);
    });
});

// Operator button events
operationButtons.forEach(button => {
    button.addEventListener("click", () => {
        appendOperator(button.dataset.operation);
    });
});

// Action button events
actionButtons.forEach(button => {
    button.addEventListener("click", () => {

        const action = button.dataset.action;

        switch (action) {
            case "clear":
                clearCalculator();
                break;

            case "delete":
                deleteNumber();
                break;

            case "decimal":
                appendDecimal();
                break;

            case "sign":
                toggleSign();
                break;

            case "percent":
                calculatePercentage();
                break;

            case "equals":
                calculate();
                break;
        }
    });
});

// Keyboard support
document.addEventListener("keydown", event => {

    if (/^\d$/.test(event.key)) {
        appendNumber(event.key);
    }

    else if (event.key === ".") {
        appendDecimal();
    }

    else if (event.key === "+") {
        appendOperator("+");
    }

    else if (event.key === "-") {
        appendOperator("−");
    }

    else if (event.key === "*") {
        appendOperator("×");
    }

    else if (event.key === "/") {
        event.preventDefault();
        appendOperator("÷");
    }

    else if (event.key === "%") {
        calculatePercentage();
    }

    else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        calculate();
    }

    else if (event.key === "Backspace") {
        deleteNumber();
    }

    else if (event.key === "Escape") {
        clearCalculator();
    }

    updateDisplay();
});
