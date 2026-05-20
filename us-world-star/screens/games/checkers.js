import { GameState, CHARS } from '../../state.js';
import { renderNavBar } from '../nav.js';

export function renderCheckers(root, params = {}) {
  // Initialize 8x8 board
  function initBoard() {
    const b = Array.from({length:8},()=>Array(8).fill(null));
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 8; c++)
        if ((r+c)%2===1) b[r][c] = {player:2,king:false};
    for (let r = 5; r < 8; r++)
      for (let c = 0; c < 8; c++)
        if ((r+c)%2===1) b[r][c] = {player:1,king:false};
    return b;
  }

  let board = initBoard();
  let selected = null;
  let currentPlayer = 1;
  let scores = [0, 0];
  const myName = GameState.getMyName();
  const partnerName = GameState.getPartnerName();
  const myChar = GameState.getMyCharacter();
  const partnerChar = GameState.getPartnerCharacter();

  function getValidMoves(r, c) {
    const piece = board[r][c];
    if (!piece || piece.player !== currentPlayer) return [];
    const moves = [];
    const dirs = piece.king ? [[-1,-1],[-1,1],[1,-1],[1,1]] : piece.player===1 ? [[-1,-1],[-1,1]] : [[1,-1],[1,1]];
    for (const [dr,dc] of dirs) {
      const nr=r+dr, nc=c+dc;
      if (nr>=0&&nr<8&&nc>=0&&nc<8) {
        if (!board[nr][nc]) moves.push({r:nr,c:nc,type:'move'});
        else if (board[nr][nc].player!==piece.player) {
          const jr=r+2*dr, jc=c+2*dc;
          if (jr>=0&&jr<8&&jc>=0&&jc<8&&!board[jr][jc]) moves.push({r:jr,c:jc,jump:{r:nr,c:nc},type:'jump'});
        }
      }
    }
    return moves;
  }

  function movePiece(fromR, fromC, toR, toC, jump) {
    board[toR][toC] = board[fromR][fromC];
    board[fromR][fromC] = null;
    if (jump) board[jump.r][jump.c] = null;
    // King me!
    if (toR === 0 && board[toR][toC].player === 1) board[toR][toC].king = true;
    if (toR === 7 && board[toR][toC].player === 2) board[toR][toC].king = true;
  }

  function checkGameOver() {
    let p1=0,p2=0;
    for (let r=0;r<8;r++) for (let c=0;c<8;c++) {
      if (board[r][c]?.player===1) p1++;
      if (board[r][c]?.player===2) p2++;
    }
    if (p1===0) return 2;
    if (p2===0) return 1;
    return null;
  }

  function render() {
    const validMoves = selected ? getValidMoves(selected.r, selected.c) : [];
    const validTargets = new Set(validMoves.map(m => `${m.r},${m.c}`));
    const winner = checkGameOver();

    root.innerHTML = `
    <div style="height:100vh;overflow-y:auto;color:white;">
      <div class="scroll-content" style="padding:16px;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
          <button onclick="window.navigate('games')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
          <h1 style="font-size:20px;font-weight:900;">Checkers 🔵</h1>
        </div>

        <div style="display:flex;justify-content:space-between;background:rgba(255,255,255,0.08);border-radius:14px;padding:10px;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:8px;${currentPlayer===1&&!winner?'':'opacity:0.6'}">
            <div style="width:18px;height:18px;border-radius:50%;background:#ff6b9d;border:2px solid white;"></div>
            <img src="${CHARS[myChar]}" style="width:32px;height:32px;object-fit:contain;" />
            <div><div style="font-size:12px;font-weight:700;">${myName}</div><div style="font-size:10px;color:#ff6b9d">${scores[0]}W</div></div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;${currentPlayer===2&&!winner?'':'opacity:0.6'}">
            <div><div style="font-size:12px;font-weight:700;text-align:right">${partnerName}</div><div style="font-size:10px;color:#4dd8ff;text-align:right">${scores[1]}W</div></div>
            <img src="${CHARS[partnerChar]}" style="width:32px;height:32px;object-fit:contain;" />
            <div style="width:18px;height:18px;border-radius:50%;background:#4dd8ff;border:2px solid white;"></div>
          </div>
        </div>

        ${winner ? `<p style="text-align:center;font-size:15px;font-weight:700;padding:10px;background:rgba(255,215,0,0.2);border-radius:10px;margin-bottom:12px;">🎉 ${winner===1?myName:partnerName} wins!</p>` :
          `<p style="text-align:center;font-size:13px;font-weight:700;margin-bottom:12px;padding:8px;background:rgba(255,255,255,0.08);border-radius:10px;">${currentPlayer===1?myName:partnerName}'s turn ${currentPlayer===1?'🩷':'💙'}</p>`}

        <!-- Board -->
        <div style="display:grid;grid-template-rows:repeat(8,1fr);max-width:320px;margin:0 auto 16px;border:2px solid rgba(255,255,255,0.2);border-radius:10px;overflow:hidden;">
          ${Array.from({length:8},(_,r)=>`
            <div style="display:grid;grid-template-columns:repeat(8,1fr);">
              ${Array.from({length:8},(_,c)=>{
                const isDark=(r+c)%2===1;
                const piece=board[r][c];
                const isSelected=selected&&selected.r===r&&selected.c===c;
                const isTarget=validTargets.has(`${r},${c}`);
                return `<div onclick="window._checkerClick(${r},${c})"
                  style="aspect-ratio:1;background:${isDark?(isTarget?'rgba(100,255,100,0.5)':isSelected?'rgba(255,215,0,0.4)':'rgba(80,40,20,0.8)'):'rgba(230,210,180,0.9)'};display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative;">
                  ${piece ? `<div style="width:75%;height:75%;border-radius:50%;background:${piece.player===1?'#ff6b9d':'#4dd8ff'};border:3px solid ${piece.player===1?'#ff3a7a':'#00b8e6'};box-shadow:inset 0 -3px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:10px;">${piece.king?'♛':''}</div>` : ''}
                  ${isTarget&&!piece?`<div style="width:30%;height:30%;border-radius:50%;background:rgba(100,255,100,0.6);"></div>`:''}
                </div>`;
              }).join('')}
            </div>
          `).join('')}
        </div>

        <div style="display:flex;gap:10px;">
          <button onclick="window._checkersReset()" class="btn-primary" style="flex:1;">New Game 🔄</button>
          <button onclick="window.navigate('games')" class="btn-secondary" style="flex:1;">Library</button>
        </div>
      </div>
      ${renderNavBar('games')}
    </div>`;
  }

  window._checkerClick = (r, c) => {
    if (checkGameOver()) return;
    const piece = board[r][c];
    if (selected) {
      const moves = getValidMoves(selected.r, selected.c);
      const move = moves.find(m => m.r===r && m.c===c);
      if (move) {
        movePiece(selected.r, selected.c, r, c, move.jump);
        selected = null;
        const w = checkGameOver();
        if (w) { scores[w-1]++; render(); window.showToast('🎉 Game over!'); return; }
        currentPlayer = currentPlayer===1?2:1;
        render();
        return;
      }
    }
    if (piece && piece.player === currentPlayer) {
      selected = {r,c};
    } else {
      selected = null;
    }
    render();
  };

  window._checkersReset = () => { board = initBoard(); selected = null; currentPlayer = 1; render(); };

  render();
}
