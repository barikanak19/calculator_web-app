 class Calculator {
            constructor(previousOperandElement, currentOperandElement, errorMessageElement, historyListElement) {
                this.previousOperandElement = previousOperandElement;
                this.currentOperandElement = currentOperandElement;
                this.errorMessageElement = errorMessageElement;
                this.historyListElement = historyListElement;
                this.history = [];
                this.clear();
            }

            clear() {
                this.currentOperand = '0';
                this.previousOperand = '';
                this.operation = undefined;
                this.shouldResetScreen = false;
                this.clearError();
            }

            delete() {
                if (this.currentOperand === '0') return;
                if (this.currentOperand.length === 1) {
                    this.currentOperand = '0';
                } else {
                    this.currentOperand = this.currentOperand.slice(0, -1);
                }
            }

            appendNumber(number) {
                // Handle decimal point
                if (number === '.' && this.currentOperand.includes('.')) return;
                
                // Reset screen if needed
                if (this.shouldResetScreen) {
                    this.currentOperand = '';
                    this.shouldResetScreen = false;
                }

                // Replace initial zero
                if (this.currentOperand === '0' && number !== '.') {
                    this.currentOperand = number;
                } else {
                    this.currentOperand += number;
                }
            }

            chooseOperation(operation) {
                if (this.currentOperand === '') return;
                
                if (this.previousOperand !== '') {
                    this.calculate();
                }
                
                this.operation = operation;
                this.previousOperand = this.currentOperand;
                this.shouldResetScreen = true;
            }

            calculate() {
                let computation;
                const prev = parseFloat(this.previousOperand);
                const current = parseFloat(this.currentOperand);
                
                // Input validation
                if (isNaN(prev) || isNaN(current)) {
                    this.showError('Invalid input');
                    return;
                }

                try {
                    switch (this.operation) {
                        case '+':
                            computation = prev + current;
                            break;
                        case '-':
                            computation = prev - current;
                            break;
                        case '*':
                            computation = prev * current;
                            break;
                        case '/':
                            if (current === 0) {
                                this.showError('Cannot divide by zero');
                                return;
                            }
                            computation = prev / current;
                            break;
                        default:
                            return;
                    }

                    // Check for invalid results
                    if (!isFinite(computation)) {
                        this.showError('Result is too large');
                        return;
                    }

                    // Round to avoid floating point errors
                    computation = Math.round(computation * 100000000) / 100000000;

                    // Add to history
                    this.addToHistory(`${this.getDisplayNumber(prev)} ${this.getOperatorSymbol(this.operation)} ${this.getDisplayNumber(current)} = ${this.getDisplayNumber(computation)}`);

                    this.currentOperand = computation.toString();
                    this.operation = undefined;
                    this.previousOperand = '';
                    this.shouldResetScreen = true;

                } catch (error) {
                    this.showError('Calculation error');
                    console.error('Calculation error:', error);
                }
            }

            getOperatorSymbol(operation) {
                const symbols = {
                    '+': '+',
                    '-': '−',
                    '*': '×',
                    '/': '÷'
                };
                return symbols[operation] || operation;
            }

            getDisplayNumber(number) {
                const stringNumber = number.toString();
                const integerDigits = parseFloat(stringNumber.split('.')[0]);
                const decimalDigits = stringNumber.split('.')[1];
                let integerDisplay;
                
                if (isNaN(integerDigits)) {
                    integerDisplay = '';
                } else {
                    integerDisplay = integerDigits.toLocaleString('en', {
                        maximumFractionDigits: 0
                    });
                }
                
                if (decimalDigits != null) {
                    return `${integerDisplay}.${decimalDigits}`;
                } else {
                    return integerDisplay;
                }
            }

            updateDisplay() {
                this.currentOperandElement.textContent = this.getDisplayNumber(this.currentOperand);
                
                if (this.operation != null) {
                    this.previousOperandElement.textContent = 
                        `${this.getDisplayNumber(this.previousOperand)} ${this.getOperatorSymbol(this.operation)}`;
                } else {
                    this.previousOperandElement.textContent = '';
                }
            }

            showError(message) {
                this.errorMessageElement.textContent = message;
                setTimeout(() => {
                    this.clearError();
                }, 3000);
            }

            clearError() {
                this.errorMessageElement.textContent = '';
            }

            addToHistory(calculation) {
                this.history.unshift(calculation);
                if (this.history.length > 10) {
                    this.history.pop();
                }
                this.updateHistory();
            }

            updateHistory() {
                if (this.history.length === 0) {
                    this.historyListElement.innerHTML = '<div style="color: #666; font-style: italic;">No history yet</div>';
                } else {
                    this.historyListElement.innerHTML = this.history
                        .map(item => `<div class="history-item">${item}</div>`)
                        .join('');
                }
            }
        }

        // DOM Elements
        const previousOperandElement = document.getElementById('previousOperand');
        const currentOperandElement = document.getElementById('currentOperand');
        const errorMessageElement = document.getElementById('errorMessage');
        const historyListElement = document.getElementById('historyList');

        const numberButtons = document.querySelectorAll('[data-number]');
        const operatorButtons = document.querySelectorAll('[data-operator]');
        const equalsButton = document.querySelector('[data-action="equals"]');
        const clearButton = document.querySelector('[data-action="clear"]');
        const deleteButton = document.querySelector('[data-action="delete"]');

        // Initialize Calculator
        const calculator = new Calculator(
            previousOperandElement,
            currentOperandElement,
            errorMessageElement,
            historyListElement
        );

        // Event Listeners - Click Events
        numberButtons.forEach(button => {
            button.addEventListener('click', () => {
                calculator.appendNumber(button.dataset.number);
                calculator.updateDisplay();
                animateButton(button);
            });
        });

        operatorButtons.forEach(button => {
            button.addEventListener('click', () => {
                calculator.chooseOperation(button.dataset.operator);
                calculator.updateDisplay();
                animateButton(button);
            });
        });

        equalsButton.addEventListener('click', () => {
            calculator.calculate();
            calculator.updateDisplay();
            animateButton(equalsButton);
        });

        clearButton.addEventListener('click', () => {
            calculator.clear();
            calculator.updateDisplay();
            animateButton(clearButton);
        });

        deleteButton.addEventListener('click', () => {
            calculator.delete();
            calculator.updateDisplay();
            animateButton(deleteButton);
        });

        // Event Listeners - Keyboard Input
        document.addEventListener('keydown', (e) => {
            // Prevent default for calculator keys
            if (e.key.match(/[0-9.+\-*/=]/) || e.key === 'Enter' || e.key === 'Escape' || e.key === 'Backspace') {
                e.preventDefault();
            }

            // Number keys
            if (e.key >= '0' && e.key <= '9') {
                calculator.appendNumber(e.key);
                calculator.updateDisplay();
                highlightKeyboardButton(e.key);
            }

            // Decimal point
            if (e.key === '.') {
                calculator.appendNumber('.');
                calculator.updateDisplay();
                highlightKeyboardButton('.');
            }

            // Operators
            if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
                calculator.chooseOperation(e.key);
                calculator.updateDisplay();
                highlightOperatorButton(e.key);
            }

            // Equals
            if (e.key === 'Enter' || e.key === '=') {
                calculator.calculate();
                calculator.updateDisplay();
                animateButton(equalsButton);
            }

            // Clear
            if (e.key === 'Escape' || e.key.toLowerCase() === 'c') {
                calculator.clear();
                calculator.updateDisplay();
                animateButton(clearButton);
            }

            // Delete
            if (e.key === 'Backspace') {
                calculator.delete();
                calculator.updateDisplay();
                animateButton(deleteButton);
            }
        });

        // Button Animation Helper
        function animateButton(button) {
            button.classList.add('button-pressed');
            setTimeout(() => {
                button.classList.remove('button-pressed');
            }, 200);
        }

        // Keyboard Button Highlight Helper
        function highlightKeyboardButton(key) {
            const button = document.querySelector(`[data-number="${key}"]`);
            if (button) {
                animateButton(button);
            }
        }

        function highlightOperatorButton(operator) {
            const button = document.querySelector(`[data-operator="${operator}"]`);
            if (button) {
                animateButton(button);
            }
        }

        // Initialize display
        calculator.updateDisplay();

        // Console message for developers
        console.log('%c Calculator Web Application ', 'background: #00f2ff; color: #000; font-size: 20px; font-weight: bold; padding: 10px;');
        console.log('%c Built with vanilla JavaScript ', 'background: #16213e; color: #00f2ff; font-size: 14px; padding: 5px;');
        console.log('Features: DOM Manipulation, Event Handling, Input Parsing, Error Handling, Keyboard Support');
  