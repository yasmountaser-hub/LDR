import { GameState, CHARS } from '../../state.js';
import { renderNavBar } from '../nav.js';

/*
  PROPER LUDO RULES:
  - 2 players (Pink & Blue), each with 4 pieces
  - Pieces start in HOME YARD (pos = -1, off-board)
  - Roll 6 to bring a piece from yard onto your starting square (rel pos 0)
  - Move pieces clockwise around 52-cell main track
  - After completing the track, enter home column (6 cells, pos 52-57)
  - pos 57 = piece is home (finished)
  - Rolling a 6 = move + roll again
  - Landing on opponent on non-safe cell = send them back to yard
  - SAFE CELLS (absolute track): 0, 8, 13, 21, 26, 34, 39, 47
  - First player to get all 4 pieces to pos 57 wins
*/

const SAFE_CELLS = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
// Player starting cell on absolute track
const PLAYER_START = { 1: 0, 2: 26 };
// Relative position where piece enters home column (51 = last track cell before home)
const HOME_ENTRY_REL = 50;
const HOME_COL_START = 52;
const HOME_FINISH = 57;

function relToAbs(relPos, player) {
  if (relPos < 0 || relPos >= HOME_COL_START) return relPos;
  return (relPos + PLAYER_START[player]) % 52;
}

export function renderLudo(root, params = {}) {
  let pieces = [
    { player: 1, pos: -1, id: 0 },
    { player: 1, pos: -1, id: 1 },
    { player: 1, pos: -1, id: 2 },
    { player: 1, pos: -1, id: 3 },
    { player: 2, pos: -1, id: 4 },
    { player: 2, pos: -1, id: 5 },
    { player: 2, pos: -1, id: 6 },
    { player: 2, pos: -1, id: 7 },
  ];
  let diceValue = null;
  let currentPlayer = 1;
  let rolled = false;
  let gameOver = null;
  let moveLog = [];

  const myName = GameState.getMyName();
  const partnerName = GameState.getPartnerName();
  const myChar = GameState.getMyCharacter();
  const partnerChar = GameState.getPartnerCharacter();

  function getMovable() {
    if (!rolled || !diceValue) return [];
    return pieces.filter(p => {
      if (p.player !== currentPlayer) return false;
      if (p.pos === HOME_FINISH) return false;
      if (p.pos === -1) return diceValue === 6;
      if (p.pos >= HOME_COL_START) return p.pos + diceValue <= HOME_FINISH;
      return p.pos + diceValue <= HOME_ENTRY_REL + (HOME_FINISH - HOME_COL_START);
    });
  }

  function doMove(pieceIdx) {
    const piece = pieces[pieceIdx];
    if (piece.player !== currentPlayer) { window.showToast("That's not your piece! 💭"); return; }
    if (!rolled || !diceValue) { window.showToast('Roll the dice first! 🎲'); return; }

    const movable = getMovable();
    if (!movable.includes(piece)) { window.showToast("Can't move this piece! Try another."); return; }

    // Enter board from yard
    if (piece.pos === -1) {
      piece.pos = 0;
      log(`${pName()} enters a piece! 🎉`);
    } else if (piece.pos >= HOME_COL_START) {
      // Moving in home column
      piece.pos += diceValue;
      if (piece.pos === HOME_FINISH) log(`🏠 ${pName()} piece reaches HOME!`);
    } else {
      // Moving on main track
      let newRelPos = piece.pos + diceValue;
      if (newRelPos > HOME_ENTRY_REL) {
        const overflow = newRelPos - HOME_ENTRY_REL - 1;
        newRelPos = HOME_COL_START + overflow;
      }
      piece.pos = newRelPos;

      // Capture check (only on main track, non-safe cells)
      if (piece.pos < HOME_COL_START) {
        const absCell = relToAbs(piece.pos, currentPlayer);
        if (!SAFE_CELLS.has(absCell)) {
          pieces.forEach((opp, oi) => {
            if (oi !== pieceIdx && opp.player !== currentPlayer && opp.pos >= 0 && opp.pos < HOME_COL_START) {
              const oppAbs = relToAbs(opp.pos, opp.player);
              if (oppAbs === absCell) {
                opp.pos = -1;
                log(`💥 ${pName()} captured opponent's piece!`);
                window.showToast('💥 Piece captured — sent to yard!');
              }
            }
          });
        }
      }
    }

    const wasRoll6 = diceValue === 6;
    diceValue = null;
    rolled = false;

    // Check win
    if (pieces.filter(p => p.player === 1 && p.pos === HOME_FINISH).length === 4) {
      gameOver = `🏆 ${myName} wins!`;
    }
    if (pieces.filter(p => p.player === 2 && p.pos === HOME_FINISH).length === 4) {
      gameOver = `🏆 ${partnerName} wins!`;
    }

    if (!gameOver) {
      if (wasRoll6) {
        window.showToast('🎲 Six! Roll again!');
      } else {
        currentPlayer = currentPlayer === 1 ? 2 : 1;
      }
    }

    render();
  }

  function rollDice() {
    if (rolled) { window.showToast('Already rolled — move a piece!'); return; }
    diceValue = Math.floor(Math.random() * 6) + 1;
    rolled = true;
    log(`${pName()} rolled a ${diceValue}`);
    if (diceValue === 6) window.showToast('🎲 Six! Move then roll again!');

    // Auto-pass if no moves
    const movable = getMovable();
    if (movable.length === 0) {
      window.showToast(`No moves available — turn passes`);
      setTimeout(() => {
        diceValue = null;
        rolled = false;
        currentPlayer = currentPlayer === 1 ? 2 : 1;
        render();
      }, 1200);
    } else {
      render();
    }
  }

  function pName() { return currentPlayer === 1 ? myName : partnerName; }

  function log(msg) {
    moveLog.unshift(msg);
    if (moveLog.length > 4) moveLog.pop();
  }

  function render() {
    const p1Home = pieces.filter(p => p.player === 1 && p.pos === HOME_FINISH).length;
    const p2Home = pieces.filter(p => p.player === 2 && p.pos === HOME_FINISH).length;
    const movable = getMovable();

    // Build track visualization
    const trackPieces = {};
    pieces.forEach(p => {
      if (p.pos >= 0 && p.pos < HOME_COL_START) {
        const abs = relToAbs(p.pos, p.player);
        if (!trackPieces[abs]) trackPieces[abs] = [];
        trackPieces[abs].push(p);
      }
    });

    root.innerHTML = `
    <div style="height:100vh;overflow-y:auto;color:white;">
      <div class="scroll-content" style="padding:20px;">

        <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
          <button onclick="window.navigate('games')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
          <h1 style="font-size:20px;font-weight:900;">Ludo 🎲</h1>
          <div style="margin-left:auto;font-size:11px;color:rgba(255,255,255,0.4);">2 players · 4 pieces each</div>
        </div>

        <!-- Players -->
        <div style="display:flex;gap:10px;margin-bottom:12px;">
          <div style="flex:1;background:${currentPlayer===1?'rgba(255,107,157,0.2)':'rgba(255,255,255,0.06)'};border:2px solid ${currentPlayer===1?'rgba(255,107,157,0.5)':'rgba(255,255,255,0.1)'};border-radius:14px;padding:10px;text-align:center;transition:all 0.3s;">
            <img src="${CHARS[myChar]}" style="width:32px;height:32px;object-fit:contain;" />
            <div style="font-size:12px;font-weight:700;margin-top:4px;">${myName}</div>
            <div style="font-size:10px;color:rgba(255,255,255,0.5);">🩷 Pink</div>
          </div>
          <div style="flex:1;background:${currentPlayer===2?'rgba(77,216,255,0.2)':'rgba(255,255,255,0.06)'};border:2px solid ${currentPlayer===2?'rgba(77,216,255,0.5)':'rgba(255,255,255,0.1)'};border-radius:14px;padding:10px;text-align:center;transition:all 0.3s;">
            <img src="${CHARS[partnerChar]}" style="width:32px;height:32px;object-fit:contain;" />
            <div style="font-size:12px;font-weight:700;margin-top:4px;">${partnerName}</div>
            <div style="font-size:10px;color:rgba(255,255,255,0.5);">💙 Blue</div>
          </div>
        </div>

        ${gameOver ? `
          <div style="text-align:center;padding:16px;background:rgba(255,215,0,0.15);border:2px solid rgba(255,215,0,0.3);border-radius:16px;margin-bottom:14px;">
            <div style="font-size:40px;margin-bottom:8px;">🏆</div>
            <p style="font-size:20px;font-weight:900;color:#FFD700;">${gameOver}</p>
            <button onclick="window._ludoReset()" class="btn-primary" style="margin-top:12px;">🔄 Play Again</button>
          </div>
        ` : `
          <div style="text-align:center;padding:8px 16px;background:rgba(255,255,255,0.06);border-radius:10px;margin-bottom:12px;font-size:13px;font-weight:700;">
            ${pName()}'s turn ${currentPlayer===1?'🩷':'💙'}
          </div>
        `}

        <!-- Yards -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">
          <!-- P1 Yard -->
          <div style="background:rgba(255,107,157,0.1);border:1px solid rgba(255,107,157,0.3);border-radius:14px;padding:12px;">
            <div style="font-size:11px;color:rgba(255,107,157,0.8);font-weight:700;margin-bottom:8px;">🩷 YARD</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${pieces.filter(p => p.player === 1).map((p, i) => `
                <div style="width:32px;height:32px;border-radius:50%;background:${p.pos===-1?'#ff6b9d':'rgba(255,107,157,0.2)'};border:2px solid rgba(255,107,157,0.5);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:white;">${p.pos===-1?i+1:''}</div>
              `).join('')}
            </div>
          </div>
          <!-- P2 Yard -->
          <div style="background:rgba(77,216,255,0.1);border:1px solid rgba(77,216,255,0.3);border-radius:14px;padding:12px;">
            <div style="font-size:11px;color:rgba(77,216,255,0.8);font-weight:700;margin-bottom:8px;">💙 YARD</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${pieces.filter(p => p.player === 2).map((p, i) => `
                <div style="width:32px;height:32px;border-radius:50%;background:${p.pos===-1?'#4dd8ff':'rgba(77,216,255,0.2)'};border:2px solid rgba(77,216,255,0.5);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:white;">${p.pos===-1?i+1:''}</div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Track (top-down view, ring of cells) -->
        <div style="background:rgba(255,255,255,0.06);border-radius:20px;padding:16px;margin-bottom:14px;">
          <div style="position:relative;width:220px;height:220px;margin:0 auto;">
            <!-- Track ring -->
            <svg style="position:absolute;inset:0;" viewBox="0 0 220 220" width="220" height="220">
              <circle cx="110" cy="110" r="90" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="28"/>
              <!-- Safe cell markers -->
              ${[...SAFE_CELLS].map(cell => {
                const angle = (cell / 52) * Math.PI * 2 - Math.PI / 2;
                const r = 90;
                const x = 110 + r * Math.cos(angle);
                const y = 110 + r * Math.sin(angle);
                return `<circle cx="${x}" cy="${y}" r="7" fill="rgba(255,215,0,0.3)" stroke="rgba(255,215,0,0.6)" stroke-width="1"/>`;
              }).join('')}
            </svg>

            <!-- Pieces on track -->
            ${Object.entries(trackPieces).map(([cell, ps]) => {
              const angle = (parseInt(cell) / 52) * Math.PI * 2 - Math.PI / 2;
              const r = 90;
              const x = 110 + r * Math.cos(angle) - 12;
              const y = 110 + r * Math.sin(angle) - 12;
              const colors = ps.map(p => p.player === 1 ? '#ff6b9d' : '#4dd8ff');
              return `
              <div style="position:absolute;left:${x}px;top:${y}px;display:flex;gap:2px;">
                ${ps.map(p => `<div onclick="window._ludoSelect(${p.id})" style="width:${24/Math.max(ps.length,1)}px;min-width:16px;height:24px;border-radius:50%;background:${p.player===1?'#ff6b9d':'#4dd8ff'};border:2px solid white;cursor:pointer;transition:all 0.2s;box-shadow:0 2px 6px rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:700;color:white;">${p.id%4+1}</div>`).join('')}
              </div>`;
            }).join('')}

            <!-- Home columns -->
            ${pieces.filter(p => p.pos >= HOME_COL_START && p.pos < HOME_FINISH).map(p => {
              const step = p.pos - HOME_COL_START;
              const angle = p.player === 1 ? -Math.PI/2 : Math.PI/2;
              const r = 72 - step * 10;
              const x = 110 + r * Math.cos(angle) - 10;
              const y = 110 + r * Math.sin(angle) - 10;
              return `<div onclick="window._ludoSelect(${p.id})" style="position:absolute;left:${x}px;top:${y}px;width:20px;height:20px;border-radius:50%;background:${p.player===1?'#ff6b9d':'#4dd8ff'};border:2px solid white;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:700;">${p.id%4+1}</div>`;
            }).join('')}

            <!-- Center -->
            <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,rgba(255,107,157,0.4),rgba(77,216,255,0.4));border:2px solid rgba(255,255,255,0.3);display:flex;align-items:center;justify-content:center;font-size:20px;">🏆</div>
          </div>

          <!-- Home progress -->
          <div style="display:flex;justify-content:center;gap:16px;margin-top:12px;">
            <div style="text-align:center;">
              <div style="font-size:10px;color:rgba(255,255,255,0.4);margin-bottom:4px;">🩷 HOME</div>
              <div style="font-size:16px;">${'💖'.repeat(p1Home)}${'⬜'.repeat(4-p1Home)}</div>
            </div>
            <div style="text-align:center;">
              <div style="font-size:10px;color:rgba(255,255,255,0.4);margin-bottom:4px;">💙 HOME</div>
              <div style="font-size:16px;">${'💙'.repeat(p2Home)}${'⬜'.repeat(4-p2Home)}</div>
            </div>
          </div>
        </div>

        <!-- Dice + actions -->
        ${!gameOver ? `
          <div style="display:flex;gap:10px;align-items:center;margin-bottom:14px;">
            <div style="font-size:52px;line-height:1;width:60px;text-align:center;">${diceValue ? ['⚀','⚁','⚂','⚃','⚄','⚅'][diceValue-1] : '🎲'}</div>
            <div style="flex:1;">
              ${!rolled ? `<button onclick="window._ludoRoll()" class="btn-primary" style="width:100%;">🎲 Roll Dice</button>` :
                `<p style="font-size:13px;font-weight:700;color:#FFD700;margin-bottom:6px;">Rolled ${diceValue}! Pick a piece below.</p>`
              }
            </div>
          </div>

          ${rolled && movable.length > 0 ? `
            <div style="background:rgba(255,215,0,0.08);border:1px solid rgba(255,215,0,0.2);border-radius:14px;padding:12px;margin-bottom:14px;">
              <p style="font-size:12px;font-weight:700;color:rgba(255,255,255,0.7);margin-bottom:8px;">Move which piece? (tap piece on board or tap below)</p>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${pieces.filter(p => p.player === currentPlayer).map((p, localIdx) => {
                  const canMove = movable.includes(p);
                  const posLabel = p.pos === -1 ? 'In yard' : p.pos >= HOME_COL_START ? `Home (${p.pos - HOME_COL_START + 1}/5)` : `Step ${p.pos}`;
                  return `<button onclick="window._ludoSelect(${p.id})" style="background:${canMove?`rgba(${currentPlayer===1?'255,107,157':'77,216,255'},0.25)`:'rgba(255,255,255,0.04)'};border:2px solid ${canMove?`rgba(${currentPlayer===1?'255,107,157':'77,216,255'},0.5)`:'rgba(255,255,255,0.1)'};color:white;border-radius:12px;padding:8px 12px;cursor:${canMove?'pointer':'not-allowed'};font-family:'Nunito',sans-serif;font-size:12px;font-weight:700;${!canMove?'opacity:0.3;':''}">
                    ${currentPlayer===1?'🩷':'💙'} #${(p.id%4)+1}<br><span style="font-size:10px;opacity:0.6;">${posLabel}</span>
                  </button>`;
                }).join('')}
              </div>
            </div>
          ` : ''}
        ` : ''}

        <!-- Rules -->
        <div style="background:rgba(255,255,255,0.04);border-radius:12px;padding:12px;margin-bottom:14px;font-size:11px;color:rgba(255,255,255,0.45);line-height:1.7;">
          ⭐ <strong>Gold</strong> = safe cells (no capture) · 🎲 Roll <strong>6</strong> to enter board · Capture sends opponent back to yard · First to get <strong>all 4 pieces home</strong> wins!
        </div>

        ${moveLog.length > 0 ? `
          <div style="background:rgba(255,255,255,0.04);border-radius:12px;padding:10px;margin-bottom:14px;">
            ${moveLog.map(m=>`<div style="font-size:11px;color:rgba(255,255,255,0.5);padding:2px 0;">${m}</div>`).join('')}
          </div>
        ` : ''}

        <button onclick="window.navigate('games')" class="btn-secondary" style="width:100%;">← Back to Library</button>
      </div>
      ${renderNavBar('games')}
    </div>`;
  }

  window._ludoRoll = rollDice;

  window._ludoSelect = (pieceId) => {
    const idx = pieces.findIndex(p => p.id === pieceId);
    if (idx === -1) return;
    doMove(idx);
  };

  window._ludoReset = () => {
    pieces = [
      { player: 1, pos: -1, id: 0 }, { player: 1, pos: -1, id: 1 },
      { player: 1, pos: -1, id: 2 }, { player: 1, pos: -1, id: 3 },
      { player: 2, pos: -1, id: 4 }, { player: 2, pos: -1, id: 5 },
      { player: 2, pos: -1, id: 6 }, { player: 2, pos: -1, id: 7 },
    ];
    diceValue = null;
    currentPlayer = 1;
    rolled = false;
    gameOver = null;
    moveLog = [];
    render();
  };

  render();
}
