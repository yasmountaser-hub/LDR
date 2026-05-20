import { GameState, CHARS } from '../state.js';
import { renderNavBar } from './nav.js';
import { renderTicTacToe } from './games/tictactoe.js';
import { renderConnect4 } from './games/connect4.js';
import { renderCheckers } from './games/checkers.js';
import { renderLudo } from './games/ludo.js';
import { renderChess } from './games/chess.js';

const GAME_LIST = [
  { id: 'tictactoe', name: 'Tic-Tac-Toe', icon: '⭕', desc: 'Classic 3×3 grid battle', color: '#FF6B9D' },
  { id: 'connect4', name: 'Connect 4', icon: '🔴', desc: 'Drop discs, connect four', color: '#FF9800' },
  { id: 'checkers', name: 'Checkers', icon: '🔵', desc: 'Jump your way to victory', color: '#4DD8FF' },
  { id: 'ludo', name: 'Ludo', icon: '🎲', desc: 'Race your pieces home', color: '#4CAF50' },
  { id: 'chess', name: 'Chess', icon: '♟', desc: 'The ultimate strategy game', color: '#C4A355' },
  { id: 'memory', name: 'Memory Match', icon: '🃏', desc: 'Find the matching pairs', color: '#FFD700' },
];

export function renderGames(root, params = {}) {
  if (params.game) {
    renderSpecificGame(root, params.game, params);
    return;
  }

  const games = GameState.get('games') || {};

  root.innerHTML = `
  <div style="height:100vh;overflow-y:auto;color:white;">
    <div class="scroll-content" style="padding:20px;">

      <!-- Header -->
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
        <button onclick="window.navigate('home')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
        <div>
          <h1 style="font-size:22px;font-weight:900;">Game Library 🎲</h1>
          <p style="color:rgba(255,255,255,0.6);font-size:12px;">Play together, stay connected</p>
        </div>
      </div>

      <!-- Power-up tip -->
      <div style="background:linear-gradient(135deg,rgba(255,107,157,0.2),rgba(196,77,255,0.2));border:1px solid rgba(255,107,157,0.3);border-radius:16px;padding:14px;margin-bottom:20px;display:flex;gap:10px;align-items:center;">
        <div style="font-size:24px">✨</div>
        <div>
          <div style="font-size:13px;font-weight:700;">Relationship Power-ups!</div>
          <div style="font-size:12px;color:rgba(255,255,255,0.6);">Send compliments and memories to unlock boosts mid-game</div>
        </div>
      </div>

      <!-- Games Grid -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
        ${GAME_LIST.map(g => `
          <div class="game-card" onclick="window.navigate('games',{game:'${g.id}'})" style="padding:20px;text-align:center;">
            <div style="font-size:36px;margin-bottom:8px;">${g.icon}</div>
            <div style="font-size:14px;font-weight:800;">${g.name}</div>
            <div style="font-size:11px;color:rgba(255,255,255,0.5);margin-top:3px;">${g.desc}</div>
            <div style="margin-top:10px;background:${g.color}30;border:1px solid ${g.color}50;border-radius:10px;padding:4px 10px;font-size:11px;color:${g.color};display:inline-block;font-weight:700;">Play Now</div>
          </div>
        `).join('')}
      </div>

    </div>
    ${renderNavBar('games')}
  </div>`;
}

function renderSpecificGame(root, gameId, params) {
  switch(gameId) {
    case 'tictactoe': renderTicTacToe(root, params); break;
    case 'connect4': renderConnect4(root, params); break;
    case 'checkers': renderCheckers(root, params); break;
    case 'ludo': renderLudo(root, params); break;
    case 'chess': renderChess(root, params); break;
    case 'memory': renderMemory(root, params); break;
    default: renderGames(root, {});
  }
}

function renderMemory(root, params) {
  const emojis = ['💕','🌸','🦋','🌟','💫','🎵','🌈','🍀','🌙','🔥','💎','🎨'];
  const cards = [...emojis, ...emojis].sort(() => Math.random() - 0.5).map((e, i) => ({ emoji: e, id: i, flipped: false, matched: false }));

  let flipped = [];
  let matches = 0;
  let moves = 0;
  let currentPlayer = 1;

  function renderBoard() {
    root.innerHTML = `
    <div style="height:100vh;overflow-y:auto;color:white;">
      <div class="scroll-content" style="padding:20px;">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
          <button onclick="window.navigate('games')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
          <div><h1 style="font-size:20px;font-weight:900;">Memory Match 🃏</h1><p style="font-size:12px;color:rgba(255,255,255,0.5)">Moves: ${moves} | Matches: ${matches}/12</p></div>
        </div>
        <div style="background:rgba(255,255,255,0.08);border-radius:16px;padding:12px;margin-bottom:16px;text-align:center;">
          <p style="font-size:13px;color:rgba(255,255,255,0.7)">Player ${currentPlayer}'s turn ${currentPlayer===1?'🌸':'💙'}</p>
        </div>
        <div id="mem-grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;">
          ${cards.map((c,i) => `
            <div id="card-${i}" onclick="window._flipCard(${i})"
              style="height:70px;border-radius:14px;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:28px;background:${c.matched ? 'rgba(100,255,150,0.2)' : c.flipped ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.1)'};border:2px solid ${c.matched ? 'rgba(100,255,150,0.5)' : c.flipped ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.15)'};transition:all 0.3s;">
              ${c.flipped || c.matched ? c.emoji : '❓'}
            </div>
          `).join('')}
        </div>
      </div>
      ${renderNavBar('games')}
    </div>`;
  }

  window._flipCard = (i) => {
    const card = cards[i];
    if (card.matched || card.flipped || flipped.length >= 2) return;
    card.flipped = true;
    flipped.push(i);
    if (flipped.length === 2) {
      moves++;
      const [a, b] = flipped;
      if (cards[a].emoji === cards[b].emoji) {
        setTimeout(() => {
          cards[a].matched = cards[b].matched = true;
          cards[a].flipped = cards[b].flipped = false;
          flipped = [];
          matches++;
          if (matches === 12) {
            renderBoard();
            setTimeout(() => window.showToast('🎉 All matched! Amazing team!'), 100);
          } else {
            renderBoard();
          }
        }, 400);
      } else {
        setTimeout(() => {
          cards[a].flipped = cards[b].flipped = false;
          flipped = [];
          currentPlayer = currentPlayer === 1 ? 2 : 1;
          renderBoard();
        }, 700);
      }
    }
    renderBoard();
  };

  renderBoard();
}
