const BOX_SIZE = 3;

const box = document.querySelector('#box');
const resetBtn = document.querySelector('#reset-btn')
const turnDisplay = document.querySelector('#turn-display');

let turn = Math.random() * 2 > 1; // true => X, false => O

let end = false;
let checkedCount = 0;
let cells = {};

function createCell(x, y) {
    const cell = document.createElement('div');
    cell.setAttribute('class', 'cell');

    cell.addEventListener('click', function () {
        if (!end && this.innerText == '') {
            const symbol = turn ? 'X' : 'O';

            cells[`${x}${y}`] = symbol; 
            this.innerText = symbol;
            checkedCount++;
  
            const win = checkWin(symbol);
            if (win || checkedCount === BOX_SIZE*BOX_SIZE) {
                if (win) {
                    alert(`Ha vinto ${symbol}!`);
                } else {
                    alert('Pareggio!');
                }
  
                turnDisplay.innerText = '';
                end = true;
                resetBtn.toggleAttribute('hidden');
                return;
            }

            turn = !turn;
            turnDisplay.innerText = turn ? 'X' : 'O';
        }
    });

    return cell;
}

function checkWin(symbol) {
    const combinations = [
        // Horizontal combinations
        ['00', '10', '20'], ['01', '11', '21'], ['02', '12', '22'],
        // Vertical Combinations
        ['00', '01', '02'], ['10', '11', '12'], ['20', '21', '22'],
        // Diagonal combinations
        ['00', '11', '22'], ['02', '11', '20']
    ]

    let result = false;
    for (const combination of combinations) {
        let win = true;
        for (const cell of combination) {
            win = win && (cells[cell] == symbol);
        }
        result = result || win;
    }

    return result;
}

function initBox() {
    end = false;
    checkedCount = 0;
    cells = {};

    resetBtn.toggleAttribute('hidden');
    turnDisplay.innerText = turn ? 'X' : 'O';
    box.innerHTML = '';
    
    for (let y = 0; y < BOX_SIZE; y++) {
        for (let x = 0; x < BOX_SIZE; x++) {
            const cell = createCell(x, y);
            box.appendChild(cell);
        }
    }
}

resetBtn.addEventListener('click', () => {
    initBox();
})

initBox();