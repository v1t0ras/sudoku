let board = [];
let timerSeconds = 0;
let timerInterval = null;
let isPaused = false;

function init() {
    newGame();
    setupEventListeners();

function setupEventListeners() {
    document.getElementById('new-game').addEventListener('click', newGame);
    document.getElementById('pause-btn').addEventListener('click', togglePause);
}

function newGame() {
    generatePuzzle();
    renderBoard();
    resetTimer();
    startTimer();
    document.getElementById('pause-btn').textContent = 'Pausar';
}

function generatePuzzle() {
    board = Array(9).fill().map(() => Array(9).fill(0));
    
    // Preenche as caixas diagonais 3x3 (independentes)
    for (let i = 0; i < 9; i += 3) {
        fillBox(i, i);
    }
    
    // Resolve o resto do tabuleiro
    solveSudoku(board);
    
    // Remove números para criar o puzzle com base na dificuldade
    const difficulty = document.getElementById('difficulty').value;
    let attempts = difficulty === 'easy' ? 30 : difficulty === 'medium' ? 40 : 50;
    while (attempts > 0) {
        let row = Math.floor(Math.random() * 9);
        let col = Math.floor(Math.random() * 9);
        if (board[row][col] !== 0) {
            board[row][col] = 0;
            attempts--;
        }
    }
}

function fillBox(row, col) {
    let num;
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            do {
                num = Math.floor(Math.random() * 9) + 1;
            } while (!isSafeInBox(row, col, num));
            board[row + i][col + j] = num;
        }
    }
}

function isSafeInBox(rowStart, colStart, num) {
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (board[rowStart + i][colStart + j] === num) return false;
        }
    }
    return true;
}

function isSafe(row, col, num) {
    // Verifica linha
    for (let i = 0; i < 9; i++) if (board[row][i] === num) return false;
    // Verifica coluna
    for (let i = 0; i < 9; i++) if (board[i][col] === num) return false;
    // Verifica caixa 3x3
    let boxRowStart = row - row % 3;
    let boxColStart = col - col % 3;
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (board[boxRowStart + i][boxColStart + j] === num) return false;
        }
    }
    return true;
}

function solveSudoku(board) {
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (board[row][col] === 0) {
                for (let num = 1; num <= 9; num++) {
                    if (isSafe(row, col, num)) {
                        board[row][col] = num;
                        if (solveSudoku(board)) return true;
                        board[row][col] = 0;
                    }
                }
                return false;
            }
        }
    }
    return true;
}

function renderBoard() {
    const boardEl = document.getElementById('board');
    boardEl.innerHTML = '';
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            
            const input = document.createElement('input');
            input.type = 'text';
            input.maxLength = 1;
            input.dataset.row = row;
            input.dataset.col = col;
            
            if (board[row][col] !== 0) {
                cell.classList.add('fixed');
                input.value = board[row][col];
                input.readOnly = true;
            } else {
                input.addEventListener('input', handleInput);
            }
            
            cell.appendChild(input);
            boardEl.appendChild(cell);
        }
    }
}

function handleInput(e) {
    const val = e.target.value;
    const row = parseInt(e.target.dataset.row, 10);
    const col = parseInt(e.target.dataset.col, 10);

    if (!/^[1-9]$/.test(val)) {
        e.target.value = '';
        return;
    }

    if (!isSafe(row, col, parseInt(val, 10))) {
        e.target.value = '';
        alert('Número inválido! Já existe na linha, coluna ou bloco.');
        return;
    }

    if (board[row][col] !== 0 && e.target.value === '') {
        board[row][col] = 0; // Permite apagar o número da célula
    } else if (!isSafe(row, col, parseInt(val, 10))) {
        e.target.value = '';
        alert('Número inválido! Já existe na linha, coluna ou bloco.');
        return;
    } else {
        board[row][col] = parseInt(val, 10);
        checkWin();
    }
}
}

function resetTimer() {
    clearInterval(timerInterval);
    timerSeconds = 0;
    updateTimerDisplay();
}

function startTimer() {
    clearInterval(timerInterval);
    isPaused = false;
    timerInterval = setInterval(() => {
        if (!isPaused) {
            timerSeconds++;
            updateTimerDisplay();
        }
    }, 1000);
}

function togglePause() {
    isPaused = !isPaused;
    const btn = document.getElementById('pause-btn');
    btn.textContent = isPaused ? 'Retomar' : 'Pausar';
}

function updateTimerDisplay() {
    const mins = Math.floor(timerSeconds / 60).toString().padStart(2, '0');
    const secs = (timerSeconds % 60).toString().padStart(2, '0');
    document.getElementById('timer').textContent = `${mins}:${secs}`;
}

init();
function checkWin() {
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (board[row][col] === 0 || !isSafe(row, col, board[row][col])) {
                return false;
            }
        }
    }
    alert('Parabéns! Você venceu!');
    resetTimer();
    return true;
}
