// Select HTML elements
const input = document.querySelector('#expression');
const result = document.querySelector('#result');
const history = document.querySelector('#history');

// Default calculator settings
let degrees = true;
let ans = 0;

// Calculator buttons
const keys = [
    'DEG', '(', ')', 'DEL', 'AC',
    'sin', 'cos', 'tan', 'log', 'ln',
    '√', 'x²', '^', '!', '%',
    '7', '8', '9', '÷', 'π',
    '4', '5', '6', '×', 'e',
    '1', '2', '3', '−', 'Ans',
    '0', '.', 'EXP', '+', '='
];

// Button input mapping
const insert = {
    sin: 'sin(',
    cos: 'cos(',
    tan: 'tan(',
    log: 'log(',
    ln: 'ln(',
    '√': 'sqrt(',
    'x²': '^2',
    EXP: 'E',
    Ans: 'ans',
    '×': '*',
    '÷': '/',
    '−': '-'
};

// Mathematical expression evaluator
function evaluate(source) {

    const tokens = source.match(
        /\d*\.?\d+(?:E[+-]?\d+)?|[a-z]+|π|[()+*/^!%\-]/g
    ) || [];

    // Validate input
    if (tokens.join('') !== source.replace(/\s/g, '')) {
        throw Error('Invalid input');
    }

    let i = 0;

    const take = () => tokens[i++];

    // Convert degrees to radians
    const angle = x => degrees ? x * Math.PI / 180 : x;

    // Scientific functions
    const funcs = {

        sin: x => Math.sin(angle(x)),

        cos: x => Math.cos(angle(x)),

        tan: x => {

            if (Math.abs(Math.cos(angle(x))) < 1e-12) {
                throw Error('Undefined');
            }

            return Math.tan(angle(x));
        },

        log: Math.log10,

        ln: Math.log,

        sqrt: Math.sqrt
    };

    // Process numbers, constants and functions
    function atom() {

        let t = take();
        let v;

        if (t === '(') {

            v = expr();

            if (take() !== ')') {
                throw Error('Missing )');
            }

        } else if (t in funcs) {

            if (take() !== '(') {
                throw Error('Expected (');
            }

            v = funcs[t](expr());

            if (take() !== ')') {
                throw Error('Missing )');
            }

        } else if (t === 'π') {

            v = Math.PI;

        } else if (t === 'e') {

            v = Math.E;

        } else if (t === 'ans') {

            v = ans;

        } else if (
            t && /^\d*\.?\d+(?:E[+-]?\d+)?$/.test(t)
        ) {

            v = Number(t);

        } else {

            throw Error('Invalid expression');
        }

        // Factorial and percentage calculations
        while (['!', '%'].includes(tokens[i])) {

            if (take() === '%') {

                v /= 100;

            } else {

                if (!Number.isInteger(v) || v < 0 || v > 170) {
                    throw Error('Invalid factorial');
                }

                let f = 1;

                for (let j = 2; j <= v; j++) {
                    f *= j;
                }

                v = f;
            }
        }

        return v;
    }

    // Power calculation
    function power() {

        let v = atom();

        if (tokens[i] === '^') {

            take();

            v = v ** unary();
        }

        return v;
    }

    // Positive and negative numbers
    function unary() {

        if (tokens[i] === '-') {

            take();

            return -unary();
        }

        if (tokens[i] === '+') {

            take();

            return unary();
        }

        return power();
    }

    // Multiplication and division
    function term() {

        let v = unary();

        while (['*', '/'].includes(tokens[i])) {

            let op = take();
            let r = unary();

            v = op === '*' ? v * r : v / r;
        }

        return v;
    }

    // Addition and subtraction
    function expr() {

        let v = term();

        while (['+', '-'].includes(tokens[i])) {

            let op = take();
            let r = term();

            v = op === '+' ? v + r : v - r;
        }

        return v;
    }

    // Final expression result
    const v = expr();

    if (i !== tokens.length || !Number.isFinite(v)) {
        throw Error('Math error');
    }

    return v;
}

// Calculate and display the result
function calculate() {

    if (!input.value.trim()) {
        return;
    }

    try {

        const original = input.value;

        ans = evaluate(original);

        result.textContent = Number(ans.toPrecision(12));

        // Remove default history message
        if (!history.querySelector('button')) {
            history.textContent = '';
        }

        // Create calculation history item
        const item = document.createElement('button');

        item.textContent = original + ' = ' + result.textContent;

        // Restore previous calculation
        item.onclick = () => {

            input.value = original;

            input.focus();
        };

        history.prepend(item);

    } catch (e) {

        result.textContent = e.message;
    }
}

// Generate calculator buttons
for (const key of keys) {

    const b = document.createElement('button');

    b.textContent = key;

    // Assign button styles
    b.className =
        key === '='
            ? 'equal'
            : key === 'AC'
                ? 'clear'
                : '+−×÷^'.includes(key)
                    ? 'op'
                    : '';

    // Handle button click events
    b.onclick = () => {

        // Equal button
        if (key === '=') {

            calculate();

        // All clear button
        } else if (key === 'AC') {

            input.value = '';

            result.textContent = '0';

        // Delete button
        } else if (key === 'DEL') {

            let a = input.selectionStart;
            let z = input.selectionEnd;

            input.setRangeText(
                '',
                a === z ? Math.max(0, a - 1) : a,
                z,
                'end'
            );

        // Degree and Radian mode
        } else if (key === 'DEG') {

            degrees = !degrees;

            b.textContent = degrees ? 'DEG' : 'RAD';

            document.querySelector('#status').textContent =
                b.textContent;

        // Insert numbers and operators
        } else {

            input.setRangeText(
                insert[key] || key,
                input.selectionStart,
                input.selectionEnd,
                'end'
            );
        }

        input.focus();
    };

    // Add button to calculator
    document.querySelector('#keys').append(b);
}

// Keyboard support
input.addEventListener('keydown', e => {

    // Calculate using Enter or Equal key
    if (e.key === 'Enter' || e.key === '=') {

        e.preventDefault();

        calculate();
    }

    // Clear using Escape key
    if (e.key === 'Escape') {

        input.value = '';

        result.textContent = '0';
    }
});

// Dark and light theme switching
document.querySelector('#theme').onclick = () => {

    document.body.classList.toggle('light');
};

// Clear calculation history
document.querySelector('#clearHistory').onclick = () => {

    history.textContent = 'No calculations yet.';
};
