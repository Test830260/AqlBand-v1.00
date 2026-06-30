export function generateFullBoard() {
  const board = Array.from({ length: 9 }, () => Array(9).fill(0));
  fillBoard(board);
  return board;
}

function fillBoard(board) {
  const nums = [1,2,3,4,5,6,7,8,9];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === 0) {
        const shuffled = [...nums].sort(() => Math.random() - 0.5);
        for (const n of shuffled) {
          if (isValid(board, r, c, n)) {
            board[r][c] = n;
            if (fillBoard(board)) return true;
            board[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

export function isValid(board, row, col, num) {
  for (let i = 0; i < 9; i++) {
    if (board[row][i] === num || board[i][col] === num) return false;
  }
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let r = br; r < br + 3; r++)
    for (let c = bc; c < bc + 3; c++)
      if (board[r][c] === num) return false;
  return true;
}

const GIVENS = { easy: 38, medium: 28, hard: 22 };

export function createPuzzle(full, difficulty) {
  const puzzle = full.map(r => [...r]);
  let toRemove = 81 - (GIVENS[difficulty] || 38);
  let tries = 0;
  while (toRemove > 0 && tries < 600) {
    const r = Math.floor(Math.random() * 9);
    const c = Math.floor(Math.random() * 9);
    if (puzzle[r][c] !== 0) { puzzle[r][c] = 0; toRemove--; }
    tries++;
  }
  return puzzle;
}

export function newSudokuGame(difficulty = 'easy') {
  const solution = generateFullBoard();
  const puzzle = createPuzzle(solution, difficulty);
  return {
    solution,
    board: puzzle.map(r => [...r]),
    fixed: puzzle.map(r => r.map(v => v !== 0)),
    errors: Array.from({ length: 9 }, () => Array(9).fill(false)),
    notes: Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => [])),
    selected: null,
    noteMode: false,
    time: 0,
    finished: false,
    mistakes: 0,
    difficulty,
  };
}

export function checkWin(board, solution) {
  return board.every((row, r) => row.every((v, c) => v === solution[r][c]));
}

export function calcSudokuScore(time, mistakes, difficulty) {
  const base = difficulty === 'easy' ? 100 : difficulty === 'medium' ? 250 : 500;
  const timeBonus = Math.max(0, 600 - time);
  const mistakePenalty = mistakes * 20;
  return Math.max(10, base + timeBonus - mistakePenalty);
}

export function formatTime(s) {
  return `${String(Math.floor(s / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;
}

// Katak uchun mumkin bo'lgan raqamlarni qaytaradi
export function getPossibleValues(board, row, col) {
  if (board[row][col] !== 0) return [];
  const possible = [];
  for (let n = 1; n <= 9; n++) {
    if (isValid(board, row, col, n)) possible.push(n);
  }
  return possible;
}
