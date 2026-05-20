import { GameState, CHARS } from '../../state.js';
import { renderNavBar } from '../nav.js';

export function renderConnect4(root, params = {}) {
  const ROWS = 6, COLS = 7;
  let board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  let currentPlayer = 1;
  let gameOver = false;
  let winCells = [];
  let scores = [0, 0];
  const myName = GameState.getMyName();
  const partnerName = GameState.getPartnerName();
  const myChar = GameState.getMyCharacter();
  const partnerChar = GameState.getPartnerCharacter();

  function dropPiece(col) {
    for (let r = ROWS - 1; r >= 0; r--) {
      if (!board[r][col]) {
        board[r][col] = currentPlayer;
        return r;
      }
    }
    return -1;
  }

  function checkWin(r, c, p) {
    const dirs = [[0,1],[1,0],[1,1],[1,-1]];
    for (const [dr, dc] of dirs) {
      let cells = [[r, c]];
      for (let d = 1; d < 4; d++) {
        const nr = r + dr * d, nc = c + dc * d;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc] === p) cells.push([nr, nc]);
        else break;
      }
      for (let d = 1; d < 4; d++) {
        const nr = r - dr * d, nc = c - dc * d;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc] === p) cells.push([nr, nc]);
        else break;
      }
      if (cells.length >= 4) return cells.slice(0, 4);
    }
    return null;
  }

  function render() {
    const p1Color = '#ff6b9d', p2Color = '#4dd8ff';
    const status = gameOver
      ? winCells.length ? `${currentPlayer === 1 ? myName : partnerName} wins! 🎉` : "It's a draw! 🤝"
      : `${currentPlayer === 1 ? myName : partnerName}'s turn`;

    root.innerHTML = `
    <div style="height:100vh;overflow-y:auto;color:white;">
      <div class="scroll-content" style="padding:16px;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
          <button onclick="window.navigate('games')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
          <h1 style="font-size:20px;font-weight:900;">Connect 4 🔴</h1>
        </div>

        <!-- Players -->
        <div style="display:flex;justify-content:space-between;background:rgba(255,255,255,0.08);border-radius:14px;padding:10px;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:8px;${currentPlayer===1&&!gameOver?'filter:brightness(1.2)':'opacity:0.6'}">
            <div style="width:14px;height:14px;border-radius:50%;background:${p1Color};"></div>
            <img src="${CHARS[myChar]}" style="width:32px;height:32px;object-fit:contain;" />
            <div><div style="font-size:12px;font-weight:700;">${myName}</div><div style="font-size:10px;color:${p1Color}">${scores[0]} wins</div></div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;${currentPlayer===2&&!gameOver?'filter:brightness(1.2)':'opacity:0.6'}">
            <div><div style="font-size:12px;font-weight:700;text-align:right">${partnerName}</div><div style="font-size:10px;color:${p2Color};text-align:right">${scores[1]} wins</div></div>
            <img src="${CHARS[partnerChar]}" style="width:32px;height:32px;object-fit:contain;" />
            <div style="width:14px;height:14px;border-radius:50%;background:${p2Color};"></div>
          </div>
        </div>

        <p style="text-align:center;font-size:13px;font-weight:700;margin-bottom:12px;padding:8px;background:rgba(255,255,255,0.08);border-radius:10px;">${status}</p>

        <!-- Column headers (tap targets) -->
        <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;max-width:340px;margin:0 auto 4px;">
          ${Array.from({length:COLS},(_,c) => `
            <div onclick="window._c4Drop(${c})" style="height:28px;display:flex;align-items:center;justify-content:center;border-radius:8px;cursor:pointer;background:rgba(255,255,255,0.05);" onmouseover="this.style.background='rgba(255,255,255,0.15)'" onmouseout="this.style.background='rgba(255,255,255,0.05)'">
              <div style="width:18px;height:18px;border-radius:50%;background:${currentPlayer===1?p1Color:p2Color};opacity:0.7;"></div>
            </div>
          `).join('')}
        </div>

        <!-- Board -->
        <div style="background:rgba(0,50,120,0.4);border-radius:16px;padding:10px;max-width:340px;margin:0 auto 16px;">
          ${Array.from({length:ROWS},(_,r) => `
            <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-bottom:4px;">
              ${Array.from({length:COLS},(_,c) => {
                const isWin = winCells.some(([wr,wc]) => wr===r && wc===c);
                const cell = board[r][c];
                return `<div style="width:100%;aspect-ratio:1;border-radius:50%;background:${cell===1?p1Color:cell===2?p2Color:'rgba(0,0,0,0.4)'};border:2px solid ${isWin?'#FFD700':cell?'rgba(255,255,255,0.3)':'rgba(255,255,255,0.1)'};box-shadow:${isWin?'0 0 10px #FFD700':cell?'inset 0 -3px 6px rgba(0,0,0,0.4)':'none'};transition:all 0.2s;cursor:pointer;" onclick="window._c4Drop(${c})"></div>`;
              }).join('')}
            </div>
          `).join('')}
        </div>

        <div style="display:flex;gap:10px;">
          <button onclick="window._c4Reset()" class="btn-primary" style="flex:1;">New Game 🔄</button>
          <button onclick="window.navigate('games')" class="btn-secondary" style="flex:1;">Library</button>
        </div>
      </div>
      ${renderNavBar('games')}
    </div>`;
  }

  window._c4Drop = (col) => {
    if (gameOver) return;
    const row = dropPiece(col);
    if (row === -1) { window.showToast('Column full!'); return; }
    const win = checkWin(row, col, currentPlayer);
    if (win) {
      winCells = win;
      gameOver = true;
      scores[currentPlayer - 1]++;
      render();
      setTimeout(() => window.showToast('🎉 Four in a row!'), 200);
      return;
    }
    if (board.every(r => r.every(c => c !== null))) {
      gameOver = true;
      render();
      return;
    }
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    render();
  };

  window._c4Reset = () => {
    board = Array.from({length:ROWS},()=>Array(COLS).fill(null));
    currentPlayer = 1;
    gameOver = false;
    winCells = [];
    render();
  };

  render();
}
