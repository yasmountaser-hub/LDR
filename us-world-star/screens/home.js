import { GameState, CHARS, MOODS } from '../state.js';
import { renderNavBar } from './nav.js';

export function renderHome(root, params = {}) {
  const myName = GameState.getMyName();
  const partnerName = GameState.getPartnerName();
  const myChar = GameState.getMyCharacter();
  const partnerChar = GameState.getPartnerCharacter();
  const myMood = GameState.getMyMood();
  const partnerMood = GameState.getPartnerMood();
  const creature = GameState.getCreature();
  const messages = GameState.getMessages();
  const unread = messages.filter(m => !m.read).length;

  const worldDesc = getWorldDescription(myMood, partnerMood);

  root.innerHTML = `
  <div style="height:100vh;overflow-y:auto;color:white;">
    <div class="scroll-content" style="padding:20px;">

      <!-- Header -->
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
        <div>
          <h1 style="font-size:22px;font-weight:900;">Our World 🌸</h1>
          <p style="color:rgba(255,255,255,0.6);font-size:13px;">${worldDesc}</p>
        </div>
        <div style="text-align:right;">
          <div style="font-size:11px;color:rgba(255,255,255,0.5);">Code</div>
          <div style="font-size:14px;font-weight:800;color:#ff6b9d;letter-spacing:2px;">${GameState.getCoupleCode()}</div>
        </div>
      </div>

      <!-- World Canvas -->
      <div id="world-canvas" style="border-radius:24px;overflow:hidden;margin-bottom:20px;position:relative;height:200px;cursor:pointer;" onclick="window.navigate('garden')">
        <img src="${CHARS.gardenBg}" style="width:100%;height:100%;object-fit:cover;" />
        <div id="world-overlay" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;padding:16px;">
          <div id="my-avatar-home" style="text-align:center;">
            <img src="${CHARS[myChar]}" style="width:72px;height:72px;object-fit:contain;filter:drop-shadow(0 4px 12px rgba(0,0,0,0.5));" />
            <div style="background:rgba(0,0,0,0.6);border-radius:20px;padding:4px 10px;font-size:11px;font-weight:700;margin-top:4px;">${myName} ${myMood.emoji}</div>
          </div>
          <div id="hug-btn" onclick="event.stopPropagation();window._sendHug()" style="background:rgba(255,107,157,0.3);border:2px solid rgba(255,107,157,0.6);border-radius:50%;width:52px;height:52px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:22px;transition:all 0.3s;box-shadow:0 0 20px rgba(255,107,157,0.3);" title="Send an invisible hug">
            🫂
          </div>
          <div id="partner-avatar-home" style="text-align:center;">
            <img src="${CHARS[partnerChar]}" style="width:72px;height:72px;object-fit:contain;filter:drop-shadow(0 4px 12px rgba(0,0,0,0.5));" />
            <div style="background:rgba(0,0,0,0.6);border-radius:20px;padding:4px 10px;font-size:11px;font-weight:700;margin-top:4px;">${partnerName} ${partnerMood.emoji}</div>
          </div>
        </div>
        <div style="position:absolute;bottom:10px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.5);border-radius:20px;padding:4px 14px;font-size:11px;color:rgba(255,255,255,0.7);">Tap to visit garden ✨</div>
      </div>

      <!-- Mood Check -->
      <div style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);border-radius:20px;padding:16px;margin-bottom:16px;">
        <h3 style="font-size:14px;font-weight:700;margin-bottom:12px;color:rgba(255,255,255,0.8);">🎭 How are you feeling?</h3>
        <div id="mood-selector" style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;">
          ${MOODS.map(m => `
            <div onclick="window._setMood('${m.mood}')" style="display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;flex-shrink:0;padding:8px 10px;border-radius:14px;border:2px solid ${myMood.mood === m.mood ? m.color : 'transparent'};background:${myMood.mood === m.mood ? m.color+'30' : 'rgba(255,255,255,0.05)'};transition:all 0.2s;" title="${m.world}">
              <span style="font-size:22px">${m.emoji}</span>
              <span style="font-size:10px;font-weight:700;color:rgba(255,255,255,0.8)">${m.label}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Quick Actions Row -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;">
        <div class="game-card" onclick="window.navigate('creature')" style="text-align:center;padding:16px;">
          <img src="${CHARS.cat}" style="width:52px;height:52px;object-fit:contain;" />
          <div style="font-size:13px;font-weight:700;margin-top:4px;">${creature.name}</div>
          <div style="font-size:11px;color:rgba(255,255,255,0.6);">❤️ ${creature.happiness}%</div>
        </div>
        <div class="game-card" onclick="window.navigate('messages')" style="text-align:center;padding:16px;position:relative;">
          <div style="font-size:36px">💌</div>
          <div style="font-size:13px;font-weight:700;margin-top:4px;">Messages</div>
          <div style="font-size:11px;color:rgba(255,255,255,0.6);">${unread > 0 ? `${unread} unread 🔴` : 'All caught up'}</div>
          ${unread > 0 ? `<div style="position:absolute;top:10px;right:10px;background:#ff3a7a;color:white;border-radius:50%;width:20px;height:20px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;">${unread}</div>` : ''}
        </div>
      </div>

      <!-- Feature Grid -->
      <h3 style="font-size:16px;font-weight:800;margin-bottom:12px;">✨ Our World</h3>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;">
        ${[
          { icon:'🌱', title:'Our Garden', sub:'Grow plants together', nav:'garden', color:'#4CAF50' },
          { icon:'🎲', title:'Play Games', sub:'Chess, Ludo & more', nav:'games', color:'#FF9800' },
          { icon:'🧩', title:'Micro Games', sub:'Quick & fun', nav:'minigames', color:'#9C88FF' },
          { icon:'💌', title:'Chat', sub:'Messages & quick sends', nav:'chat', color:'#FF6B9D' },
          { icon:'📒', title:'Journal', sub:'Your private space', nav:'journal', color:'#A78BFA' },
          { icon:'🫙', title:'Memory Jar', sub:'Little precious moments', nav:'memoryjar', color:'#F59E0B' },
          { icon:'🎵', title:'Music Vibes', sub:'Share songs by mood', nav:'music', color:'#EC4899' },
          { icon:'🃏', title:'Truth & Dare', sub:'Fun unlimited cards', nav:'truthdare', color:'#06B6D4' },
          { icon:'🧭', title:'Daily Quests', sub:'Stay connected', nav:'quests', color:'#10B981' },
          { icon:'🌙', title:'Night Mode', sub:'Fall asleep together', nav:'night', color:'#5C9CD4' },
        ].map(item => `
          <div class="game-card" onclick="window.navigate('${item.nav}')" style="text-align:center;padding:16px;">
            <div style="font-size:32px;margin-bottom:6px;">${item.icon}</div>
            <div style="font-size:13px;font-weight:700;">${item.title}</div>
            <div style="font-size:11px;color:rgba(255,255,255,0.5);margin-top:2px;">${item.sub}</div>
          </div>
        `).join('')}
      </div>

      <!-- Invite Partner -->
      <div style="background:linear-gradient(135deg,rgba(255,107,157,0.2),rgba(196,77,255,0.2));border:1px solid rgba(255,107,157,0.3);border-radius:20px;padding:16px;margin-bottom:16px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <div style="font-size:32px">📲</div>
          <div style="flex:1">
            <div style="font-size:14px;font-weight:700;">Invite Your Partner</div>
            <div style="font-size:12px;color:rgba(255,255,255,0.6);">Share the magic together</div>
          </div>
          <button onclick="window._showInvite()" class="btn-primary" style="padding:10px 18px;font-size:13px;">Share 💕</button>
        </div>
      </div>

    </div>
    ${renderNavBar('home')}
  </div>`;

  setupHomeEvents();
}

function setupHomeEvents() {
  window._setMood = (moodKey) => {
    const mood = MOODS.find(m => m.mood === moodKey);
    if (!mood) return;
    GameState.setMood(mood);
    window.showToast(`${mood.emoji} ${mood.world}`);
    // Re-render mood selector
    const ms = document.getElementById('mood-selector');
    if (ms) {
      ms.innerHTML = MOODS.map(m => `
        <div onclick="window._setMood('${m.mood}')" style="display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;flex-shrink:0;padding:8px 10px;border-radius:14px;border:2px solid ${moodKey === m.mood ? m.color : 'transparent'};background:${moodKey === m.mood ? m.color+'30' : 'rgba(255,255,255,0.05)'};transition:all 0.2s;">
          <span style="font-size:22px">${m.emoji}</span>
          <span style="font-size:10px;font-weight:700;color:rgba(255,255,255,0.8)">${m.label}</span>
        </div>
      `).join('');
    }
  };

  window._sendHug = () => {
    GameState.sendHug();
    const btn = document.getElementById('hug-btn');
    if (btn) {
      btn.style.transform = 'scale(1.4)';
      btn.style.background = 'rgba(255,107,157,0.6)';
      btn.style.boxShadow = '0 0 40px rgba(255,107,157,0.8)';
      const partnerAvatar = document.getElementById('partner-avatar-home');
      if (partnerAvatar) partnerAvatar.style.filter = 'drop-shadow(0 0 20px #ff6b9d)';
      setTimeout(() => {
        btn.style.transform = 'scale(1)';
        btn.style.background = 'rgba(255,107,157,0.3)';
        btn.style.boxShadow = '0 0 20px rgba(255,107,157,0.3)';
      }, 600);
    }
    window.showToast('🫂 Invisible hug sent!');
  };

  window._showInvite = () => {
    const code = GameState.getCoupleCode();
    const url = `${window.location.origin}${window.location.pathname}?invite=${code}`;
    window.showModal('💕 Invite Your Partner', `
      <div style="text-align:center">
        <p style="color:rgba(255,255,255,0.7);font-size:14px;margin-bottom:16px;">Share this link or code:</p>
        <div class="invite-box" onclick="navigator.clipboard?.writeText('${url}');window.showToast('Copied!')">${url}</div>
        <p style="color:rgba(255,255,255,0.4);font-size:12px;margin-top:6px;">Tap to copy</p>
        <div style="margin-top:16px;background:rgba(255,255,255,0.08);border-radius:12px;padding:14px;">
          <div style="font-size:12px;color:rgba(255,255,255,0.5)">Couple Code</div>
          <div style="font-size:32px;font-weight:900;color:#ff6b9d;letter-spacing:6px;">${code}</div>
        </div>
      </div>
    `, [
      { text: '📋 Copy Link', primary: true, action: () => { navigator.clipboard?.writeText(url); window.showToast('Link copied! 💕'); } },
      { text: 'Close', action: () => {} }
    ]);
  };
}

function getWorldDescription(myMood, partnerMood) {
  const moods = [myMood.mood, partnerMood.mood];
  if (moods.includes('in_love')) return '🦋 Fireflies dance in the air';
  if (moods.includes('happy') && moods.includes('excited')) return '☀️ The world shines bright with joy';
  if (moods.every(m => m === 'calm')) return '🌿 Peaceful lavender fills the meadow';
  if (moods.includes('sad')) return '🌧️ Gentle rain nourishes the earth';
  if (moods.includes('anxious')) return '🌀 The wind stirs the leaves';
  if (moods.includes('tired')) return '🌙 Dusk settles softly';
  return '🌸 Your magical world awaits';
}
