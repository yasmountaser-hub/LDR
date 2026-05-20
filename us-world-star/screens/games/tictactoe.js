import { GameState, CHARS } from '../../state.js';
import { renderNavBar } from '../nav.js';

export function renderTicTacToe(root, params = {}) {
  let board = Array(9).fill(null);
  let currentPlayer = 'X';
  let gameOver = false;
  let winner = null;
  let powerUpActive = false;
  let scores = [0, 0, 0]; // P1 wins, P2 wins, draws
  const myChar = GameState.getMyCharacter();
  const partnerChar = GameState.getPartnerCharacter();
  const myName = GameState.getMyName();
  const partnerName = GameState.getPartnerName();

  const powerUps = [
    { text: 'Send a compliment to unlock a boost! 💕', icon: '💕' },
    { text: 'Share a memory to roll again! 📸', icon: '📸' },
    { text: 'Say something sweet for an extra move! 🌸', icon: '🌸' },
  ];

  function checkWinner(b) {
    const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for (const [a,bb,c] of wins) {
      if (b[a] && b[a] === b[bb] && b[a] === b[c]) return { winner: b[a], line: [a,bb,c] };
    }
    if (b.every(Boolean)) return { winner: 'draw' };
    return null;
  }

  function render() {
    const result = checkWinner(board);
    const status = result
      ? result.winner === 'draw' ? "It's a draw! 🤝"
        : result.winner === 'X' ? `${myName} wins! 🎉`
        : `${partnerName} wins! 🎉`
      : `${currentPlayer === 'X' ? myName : partnerName}'s turn ${currentPlayer === 'X' ? '🌸' : '💙'}`;

    root.innerHTML = `
    <div style="height:100vh;overflow-y:auto;color:white;">
      <div class="scroll-content" style="padding:20px;">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
          <button onclick="window.navigate('games')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
          <h1 style="font-size:20px;font-weight:900;">Tic-Tac-Toe ⭕</h1>
        </div>

        <!-- Players -->
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;background:rgba(255,255,255,0.08);border-radius:16px;padding:12px;">
          <div style="display:flex;align-items:center;gap:10px;${currentPlayer === 'X' && !gameOver ? 'background:rgba(255,107,157,0.2);border-radius:12px;padding:6px 10px;' : 'padding:6px 10px;'}">
            <img src="${CHARS[myChar]}" style="width:40px;height:40px;object-fit:contain;" />
            <div><div style="font-size:13px;font-weight:700;">${myName}</div><div style="font-size:11px;color:#ff6b9d;">🌸 ${scores[0]} wins</div></div>
          </div>
          <div style="font-size:20px;font-weight:900;color:rgba(255,255,255,0.5);">VS</div>
          <div style="display:flex;align-items:center;gap:10px;${currentPlayer === 'O' && !gameOver ? 'background:rgba(77,216,255,0.2);border-radius:12px;padding:6px 10px;' : 'padding:6px 10px;'}">
            <div style="text-align:right"><div style="font-size:13px;font-weight:700;">${partnerName}</div><div style="font-size:11px;color:#4dd8ff;">💙 ${scores[1]} wins</div></div>
            <img src="${CHARS[partnerChar]}" style="width:40px;height:40px;object-fit:contain;" />
          </div>
        </div>

        <!-- Status -->
        <div style="text-align:center;margin-bottom:16px;padding:12px;background:rgba(255,255,255,0.08);border-radius:14px;">
          <p style="font-size:15px;font-weight:700;">${status}</p>
        </div>

        <!-- Board -->
        <div id="ttt-board" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:280px;margin:0 auto 20px;">
          ${board.map((cell, i) => {
            const isWinCell = result?.line?.includes(i);
            return `<div onclick="window._tttMove(${i})"
              style="height:80px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:900;cursor:pointer;background:${isWinCell ? 'rgba(255,215,0,0.3)' : 'rgba(255,255,255,0.1)'};border:2px solid ${isWinCell ? '#FFD700' : cell ? (cell==='X'?'rgba(255,107,157,0.4)':'rgba(77,216,255,0.4)') : 'rgba(255,255,255,0.15)'};transition:all 0.2s;color:${cell==='X'?'#ff6b9d':'#4dd8ff'};">
              ${cell || ''}
            </div>`;
          }).join('')}
        </div>

        <!-- Power up -->
        ${!gameOver && !result ? `
        <div id="powerup-area" style="background:linear-gradient(135deg,rgba(255,107,157,0.15),rgba(196,77,255,0.15));border:1px solid rgba(255,107,157,0.3);border-radius:16px;padding:14px;margin-bottom:16px;">
          <p style="font-size:12px;color:rgba(255,255,255,0.7);margin-bottom:10px;">✨ Power-Up:</p>
          <p style="font-size:13px;font-weight:700;">${powerUps[Math.floor(Math.random() * powerUps.length)].text}</p>
          <button onclick="window._usePowerUp()" style="margin-top:10px;background:rgba(255,107,157,0.3);border:1px solid rgba(255,107,157,0.5);color:white;border-radius:20px;padding:8px 18px;cursor:pointer;font-size:12px;font-weight:700;">Activate!</button>
        </div>
        ` : ''}

        <!-- Buttons -->
        <div style="display:flex;gap:10px;">
          <button onclick="window._tttReset()" class="btn-primary" style="flex:1;">New Game 🔄</button>
          ${result ? `<button onclick="window.navigate('games')" class="btn-secondary" style="flex:1;">Game Library</button>` : ''}
        </div>
      </div>
      ${renderNavBar('games')}
    </div>`;
  }

  window._tttMove = (i) => {
    if (board[i] || checkWinner(board)) return;
    board[i] = currentPlayer;
    const result = checkWinner(board);
    if (result) {
      gameOver = true;
      if (result.winner === 'X') scores[0]++;
      else if (result.winner === 'O') scores[1]++;
      else scores[2]++;
    } else {
      currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    }
    render();
    if (result && result.winner !== 'draw') setTimeout(() => window.showToast('🎉 Victory!'), 200);
  };

  window._tttReset = () => {
    board = Array(9).fill(null);
    currentPlayer = 'X';
    gameOver = false;
    winner = null;
    render();
  };

  window._usePowerUp = () => {
    const msgs = ['💕 Love boost activated! Your heart grows stronger!', '📸 Memory shared! Extra energy!', '🌸 Sweet words power you up!'];
    window.showToast(msgs[Math.floor(Math.random() * msgs.length)]);
    const pa = document.getElementById('powerup-area');
    if (pa) { pa.style.background = 'rgba(255,215,0,0.2)'; pa.style.borderColor = '#FFD700'; }
  };

  render();
}
