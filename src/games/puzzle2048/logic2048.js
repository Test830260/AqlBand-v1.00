export function newBoard() {
  let board = Array.from({ length: 4 }, () => Array(4).fill(0));
  board = addTile(board);
  board = addTile(board);
  return board;
}

export function addTile(board) {
  const empty = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      if (board[r][c] === 0) empty.push([r, c]);
  if (empty.length === 0) return board;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const newBoard = board.map(row => [...row]);
  newBoard[r][c] = Math.random() < 0.9 ? 2 : 4;
  return newBoard;
}

function slideRow(row) {
  const nums = row.filter(v => v !== 0);
  let score = 0;
  const merged = [];
  let i = 0;
  while (i < nums.length) {
    if (i + 1 < nums.length && nums[i] === nums[i + 1]) {
      merged.push(nums[i] * 2);
      score += nums[i] * 2;
      i += 2;
    } else {
      merged.push(nums[i]);
      i++;
    }
  }
  while (merged.length < 4) merged.push(0);
  return { row: merged, score };
}

export function move(board, direction) {
  let newBoard = board.map(r => [...r]);
  let totalScore = 0;
  let moved = false;

  if (direction === 'left') {
    for (let r = 0; r < 4; r++) {
      const { row, score } = slideRow(newBoard[r]);
      if (row.join() !== newBoard[r].join()) moved = true;
      newBoard[r] = row;
      totalScore += score;
    }
  } else if (direction === 'right') {
    for (let r = 0; r < 4; r++) {
      const { row, score } = slideRow([...newBoard[r]].reverse());
      const reversed = row.reverse();
      if (reversed.join() !== newBoard[r].join()) moved = true;
      newBoard[r] = reversed;
      totalScore += score;
    }
  } else if (direction === 'up') {
    for (let c = 0; c < 4; c++) {
      const col = newBoard.map(r => r[c]);
      const { row, score } = slideRow(col);
      for (let r = 0; r < 4; r++) {
        if (newBoard[r][c] !== row[r]) moved = true;
        newBoard[r][c] = row[r];
      }
      totalScore += score;
    }
  } else if (direction === 'down') {
    for (let c = 0; c < 4; c++) {
      const col = newBoard.map(r => r[c]).reverse();
      const { row, score } = slideRow(col);
      const reversed = row.reverse();
      for (let r = 0; r < 4; r++) {
        if (newBoard[r][c] !== reversed[r]) moved = true;
        newBoard[r][c] = reversed[r];
      }
      totalScore += score;
    }
  }

  if (moved) newBoard = addTile(newBoard);
  return { board: newBoard, score: totalScore, moved };
}

export function isGameOver(board) {
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) return false;
      if (c < 3 && board[r][c] === board[r][c + 1]) return false;
      if (r < 3 && board[r][c] === board[r + 1][c]) return false;
    }
  return true;
}

export function hasWon(board) {
  return board.some(row => row.some(v => v >= 2048));
}

export const TILE_COLORS = {
  0:    { bg: '#1a1a24', text: 'transparent' },
  2:    { bg: '#2d2b45', text: '#f0eeff' },
  4:    { bg: '#3a3560', text: '#f0eeff' },
  8:    { bg: '#5a4fcf', text: '#ffffff' },
  16:   { bg: '#6b5ce7', text: '#ffffff' },
  32:   { bg: '#7c6af7', text: '#ffffff' },
  64:   { bg: '#9b59f5', text: '#ffffff' },
  128:  { bg: '#a855f7', text: '#ffffff' },
  256:  { bg: '#c084fc', text: '#ffffff' },
  512:  { bg: '#e879f9', text: '#ffffff' },
  1024: { bg: '#f0abfc', text: '#1a0a2e' },
  2048: { bg: '#fbbf24', text: '#1a0a2e' },
};
