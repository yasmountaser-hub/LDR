import { GameState } from './state.js';
import { renderLanding } from './screens/landing.js';
import { renderHome } from './screens/home.js';
import { renderGarden } from './screens/garden.js';
import { renderGames } from './screens/games.js';
import { renderCreature } from './screens/creature.js';
import { renderQuests } from './screens/quests.js';
import { renderNightMode } from './screens/night.js';
import { renderMessages } from './screens/messages.js';
import { renderMiniGames } from './screens/minigames.js';
import { renderProfile } from './screens/profile.js';
import { renderJournal } from './screens/journal.js';
import { renderMemoryJar } from './screens/memoryjar.js';
import { renderChat } from './screens/chat.js';
import { renderMusic } from './screens/music.js';
import { renderTruthDare } from './screens/truthdare.js';

window.GS = GameState;
window.navigate = navigate;
window.showToast = showToast;

let currentScreen = null;

function navigate(screen, params = {}) {
  const root = document.getElementById('game-root');
  root.innerHTML = '';
  currentScreen = screen;

  // Background canvas for ambient effects
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:0;';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  root.appendChild(canvas);
  startAmbientCanvas(canvas);

  const container = document.createElement('div');
  container.id = 'screen-container';
  container.style.cssText = 'position:relative;z-index:1;width:100%;height:100%;';
  root.appendChild(container);

  switch(screen) {
    case 'landing': renderLanding(container, params); break;
    case 'home': renderHome(container, params); break;
    case 'garden': renderGarden(container, params); break;
    case 'games': renderGames(container, params); break;
    case 'creature': renderCreature(container, params); break;
    case 'quests': renderQuests(container, params); break;
    case 'night': renderNightMode(container, params); break;
    case 'messages': renderMessages(container, params); break;
    case 'minigames': renderMiniGames(container, params); break;
    case 'profile': renderProfile(container, params); break;
    case 'journal': renderJournal(container, params); break;
    case 'memoryjar': renderMemoryJar(container, params); break;
    case 'chat': renderChat(container, params); break;
    case 'music': renderMusic(container, params); break;
    case 'truthdare': renderTruthDare(container, params); break;
    default: renderHome(container, params);
  }
}

function startAmbientCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  const mood = GameState.getMyMood();
  let animId;

  const particles = [];
  for (let i = 0; i < 40; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 3 + 1,
      speed: Math.random() * 0.5 + 0.2,
      opacity: Math.random() * 0.6 + 0.1,
      hue: Math.random() * 60 + 280
    });
  }

  function getBgGradient() {
    const m = mood?.mood || 'happy';
    const gradients = {
      happy: ['#1a0a2e', '#2d1060', '#1a0a2e'],
      calm: ['#0a1a2e', '#0d2d3d', '#0a1a2e'],
      excited: ['#2e0a1a', '#3d1060', '#2e0a1a'],
      sad: ['#0a0a1e', '#1a1a3d', '#0a0a1e'],
      anxious: ['#1e1a0a', '#3d3010', '#1e1a0a'],
      tired: ['#141414', '#2a1a2e', '#141414'],
      in_love: ['#2e0a2e', '#3d0a60', '#2e0a2e']
    };
    return gradients[m] || gradients.happy;
  }

  function draw() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = getBgGradient();
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, colors[0]);
    grad.addColorStop(0.5, colors[1]);
    grad.addColorStop(1, colors[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    particles.forEach(p => {
      p.y -= p.speed;
      p.x += Math.sin(Date.now() * 0.001 + p.y * 0.01) * 0.3;
      if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
      ctx.save();
      ctx.globalAlpha = p.opacity * (0.5 + 0.5 * Math.sin(Date.now() * 0.002 + p.x));
      ctx.fillStyle = `hsl(${p.hue}, 80%, 70%)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    animId = requestAnimationFrame(draw);
  }
  draw();
  canvas._stop = () => cancelAnimationFrame(animId);
}

function showToast(msg, duration = 2500) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity 0.4s'; setTimeout(() => t.remove(), 400); }, duration);
}

window.showModal = function(title, content, buttons = []) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal-box">
      <h2 style="font-size:20px;font-weight:800;margin-bottom:16px;text-align:center">${title}</h2>
      <div style="margin-bottom:20px">${content}</div>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
        ${buttons.map((b,i) => `<button onclick="window._modalBtn(${i})" class="${b.primary ? 'btn-primary' : 'btn-secondary'}">${b.text}</button>`).join('')}
      </div>
    </div>`;
  document.body.appendChild(overlay);
  overlay.addEventListener('click', e => { if(e.target === overlay) overlay.remove(); });
  window._modalBtn = (i) => { overlay.remove(); if(buttons[i].action) buttons[i].action(); };
  return overlay;
};

document.addEventListener('DOMContentLoaded', () => {
  // Check URL for invite or existing session
  const hash = window.location.hash;
  const params = new URLSearchParams(window.location.search);
  const inviteCode = params.get('invite') || (hash.startsWith('#invite=') ? hash.slice(8) : null);

  if (inviteCode) {
    GameState.setInviteCode(inviteCode);
    navigate('landing', { invite: inviteCode });
  } else if (GameState.isSetup()) {
    navigate('home');
  } else {
    navigate('landing');
  }

  window.addEventListener('resize', () => {
    // Refit canvas
    const c = document.querySelector('canvas');
    if (c) { c.width = window.innerWidth; c.height = window.innerHeight; }
  });
});
