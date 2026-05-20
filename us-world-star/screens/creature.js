import { GameState, CHARS } from '../state.js';
import { renderNavBar } from './nav.js';

export function renderCreature(root, params = {}) {
  const creature = GameState.getCreature();
  const myName = GameState.getMyName();
  const partnerName = GameState.getPartnerName();

  function getCreatureMood() {
    if (creature.happiness >= 80) return { face: '😊', status: 'Absolutely thriving!', color: '#4CAF50' };
    if (creature.happiness >= 60) return { face: '🙂', status: 'Doing well', color: '#8BC34A' };
    if (creature.happiness >= 40) return { face: '😐', status: 'Needs some love...', color: '#FFB300' };
    return { face: '😢', status: 'Please take care of me!', color: '#F44336' };
  }

  const mood = getCreatureMood();

  root.innerHTML = `
  <div style="height:100vh;overflow-y:auto;color:white;">
    <div class="scroll-content" style="padding:20px;">

      <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
        <button onclick="window.navigate('home')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
        <div>
          <h1 style="font-size:22px;font-weight:900;">${creature.name} 🐾</h1>
          <p style="color:rgba(255,255,255,0.6);font-size:12px;">Your shared magical companion • Lv.${creature.level}</p>
        </div>
      </div>

      <!-- Creature Display -->
      <div style="text-align:center;background:linear-gradient(135deg,rgba(255,107,157,0.15),rgba(196,77,255,0.2));border:1px solid rgba(255,107,157,0.3);border-radius:28px;padding:28px;margin-bottom:20px;position:relative;overflow:hidden;">
        <div style="position:absolute;inset:0;pointer-events:none;">
          ${Array.from({length:8},(_,i)=>`<div class="firefly" style="left:${10+i*12}%;top:${20+Math.sin(i)*30}%;animation-delay:${i*0.5}s;animation-duration:${3+i*0.4}s;"></div>`).join('')}
        </div>
        <img src="${CHARS.cat}" id="creature-img" style="width:140px;height:140px;object-fit:contain;filter:drop-shadow(0 0 20px rgba(255,107,157,0.6));cursor:pointer;transition:all 0.3s;" onclick="window._petCreature()" />
        <div style="margin-top:12px;">
          <div style="font-size:24px">${mood.face}</div>
          <div style="font-size:16px;font-weight:700;margin-top:4px;">${mood.status}</div>
          <div style="font-size:12px;color:rgba(255,255,255,0.5);margin-top:2px;">Click to pet! 🤍</div>
        </div>

        <!-- Level & XP -->
        <div style="background:rgba(0,0,0,0.3);border-radius:12px;padding:8px 16px;margin-top:12px;display:inline-block;">
          <div style="font-size:12px;color:rgba(255,255,255,0.6);">Level ${creature.level} • ${creature.xp}/100 XP</div>
          <div style="margin-top:4px;background:rgba(255,255,255,0.1);border-radius:10px;height:6px;width:150px;">
            <div style="width:${creature.xp}%;background:linear-gradient(90deg,#ff6b9d,#c44dff);border-radius:10px;height:6px;"></div>
          </div>
        </div>
      </div>

      <!-- Stats -->
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:20px;">
        ${[
          { label: 'Happiness', val: creature.happiness, color: '#ff6b9d', icon: '❤️' },
          { label: 'Hunger', val: creature.hunger, color: '#FF9800', icon: '🍓' },
          { label: 'Energy', val: creature.energy, color: '#4DD8FF', icon: '⚡' },
        ].map(s => `
          <div style="background:rgba(255,255,255,0.08);border-radius:14px;padding:12px;text-align:center;">
            <div style="font-size:20px">${s.icon}</div>
            <div style="font-size:22px;font-weight:900;color:${s.color}">${s.val}</div>
            <div style="font-size:10px;color:rgba(255,255,255,0.6)">${s.label}</div>
            <div style="margin-top:4px;background:rgba(255,255,255,0.1);border-radius:5px;height:4px;">
              <div style="width:${s.val}%;background:${s.color};border-radius:5px;height:4px;"></div>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Care Actions -->
      <h3 style="font-size:15px;font-weight:700;margin-bottom:12px;">💝 Take Care of ${creature.name}</h3>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
        <button onclick="window._feedCreature()" class="game-card" style="padding:16px;text-align:center;border:none;color:white;cursor:pointer;">
          <div style="font-size:32px">🍓</div>
          <div style="font-weight:700;margin-top:4px;">Feed</div>
          <div style="font-size:11px;color:rgba(255,255,255,0.5);">+20 hunger, +10 happy</div>
        </button>
        <button onclick="window._petCreature()" class="game-card" style="padding:16px;text-align:center;border:none;color:white;cursor:pointer;">
          <div style="font-size:32px">🤍</div>
          <div style="font-weight:700;margin-top:4px;">Pet</div>
          <div style="font-size:11px;color:rgba(255,255,255,0.5);">+15 happiness</div>
        </button>
        <button onclick="window._playCreature()" class="game-card" style="padding:16px;text-align:center;border:none;color:white;cursor:pointer;">
          <div style="font-size:32px">🎮</div>
          <div style="font-weight:700;margin-top:4px;">Play</div>
          <div style="font-size:11px;color:rgba(255,255,255,0.5);">+20 happy, -15 energy</div>
        </button>
        <button onclick="window._nameCreature()" class="game-card" style="padding:16px;text-align:center;border:none;color:white;cursor:pointer;">
          <div style="font-size:32px">✏️</div>
          <div style="font-weight:700;margin-top:4px;">Rename</div>
          <div style="font-size:11px;color:rgba(255,255,255,0.5);">Choose together</div>
        </button>
      </div>

      <!-- Creature notes -->
      <div style="background:rgba(255,255,255,0.08);border-radius:16px;padding:14px;margin-bottom:16px;">
        <div style="font-size:13px;color:rgba(255,255,255,0.7);margin-bottom:6px;">🎁 ${creature.name} has a gift for ${partnerName}!</div>
        <div style="font-size:14px;font-weight:700;">💝 "${getCreatureMessage(creature)}"</div>
      </div>

    </div>
    ${renderNavBar('creature')}
  </div>`;

  window._feedCreature = () => { GameState.feedCreature(); window.showToast(`🍓 ${creature.name} loved that!`); window.navigate('creature'); };
  window._petCreature = () => {
    GameState.petCreature();
    const img = document.getElementById('creature-img');
    if (img) { img.style.transform = 'scale(1.3)'; img.style.filter = 'drop-shadow(0 0 30px rgba(255,215,0,0.8))'; setTimeout(() => { img.style.transform = 'scale(1)'; img.style.filter = 'drop-shadow(0 0 20px rgba(255,107,157,0.6))'; }, 400); }
    window.showToast(`🤍 ${creature.name} purrs!`);
  };
  window._playCreature = () => { GameState.playCreature(); window.showToast(`🎮 ${creature.name} had so much fun!`); window.navigate('creature'); };
  window._nameCreature = () => {
    window.showModal('✏️ Rename Your Companion', `
      <input id="new-name" class="game-input" placeholder="New name..." value="${creature.name}" />
    `, [
      { text: '💕 Save', primary: true, action: () => {
        const name = document.getElementById('new-name')?.value.trim() || creature.name;
        GameState.update('creature', c => ({ ...c, name }));
        window.showToast(`✨ Now named ${name}!`);
        window.navigate('creature');
      }},
      { text: 'Cancel', action: () => {} }
    ]);
  };
}

function getCreatureMessage(c) {
  const msgs = [
    'I love you both so much! 🌸',
    'Thank you for taking care of me today!',
    'Your love makes the world magical ✨',
    'I brought you some sunshine 🌞',
    'Cuddles incoming! 🤍',
    'You two are my favorite humans!'
  ];
  return msgs[Math.floor(c.happiness / 17) % msgs.length];
}
