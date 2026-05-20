import { GameState, CHARS, MOODS } from '../state.js';
import { renderNavBar } from './nav.js';

export function renderProfile(root, params = {}) {
  const myName = GameState.getMyName();
  const partnerName = GameState.getPartnerName();
  const myChar = GameState.getMyCharacter();
  const partnerChar = GameState.getPartnerCharacter();
  const stats = GameState.getStats();
  const garden = GameState.getGarden();
  const creature = GameState.getCreature();
  const quests = GameState.getQuests();

  root.innerHTML = `
  <div style="height:100vh;overflow-y:auto;color:white;">
    <div class="scroll-content" style="padding:20px;">

      <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
        <button onclick="window.navigate('home')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
        <h1 style="font-size:22px;font-weight:900;">Our Profile 💕</h1>
      </div>

      <!-- Couple profile -->
      <div style="background:linear-gradient(135deg,rgba(255,107,157,0.2),rgba(196,77,255,0.2));border:1px solid rgba(255,107,157,0.3);border-radius:24px;padding:24px;margin-bottom:20px;text-align:center;">
        <div style="display:flex;justify-content:center;gap:20px;margin-bottom:16px;">
          <div>
            <img src="${CHARS[myChar]}" style="width:80px;height:80px;object-fit:contain;" />
            <div style="font-size:14px;font-weight:700;margin-top:4px;">${myName}</div>
          </div>
          <div style="font-size:28px;align-self:center;">💕</div>
          <div>
            <img src="${CHARS[partnerChar]}" style="width:80px;height:80px;object-fit:contain;" />
            <div style="font-size:14px;font-weight:700;margin-top:4px;">${partnerName}</div>
          </div>
        </div>
        <div style="font-size:12px;color:rgba(255,255,255,0.5);">Couple Code</div>
        <div style="font-size:24px;font-weight:900;color:#ff6b9d;letter-spacing:4px;">${GameState.getCoupleCode()}</div>
      </div>

      <!-- Stats -->
      <h3 style="font-size:15px;font-weight:700;margin-bottom:12px;">📊 Our Stats</h3>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
        ${[
          { icon:'🧭', label:'Quests Done', val: quests.completed?.length || 0 },
          { icon:'🔥', label:'Day Streak', val: quests.streak || 0 },
          { icon:'🌱', label:'Plants Grown', val: garden.plants?.length || 0 },
          { icon:'🫂', label:'Hugs Given', val: stats.hugsGiven || 0 },
          { icon:'⭐', label:'Creature Level', val: creature.level },
          { icon:'💌', label:'Notes Sent', val: GameState.getMessages().length },
        ].map(s => `
          <div style="background:rgba(255,255,255,0.08);border-radius:14px;padding:14px;text-align:center;">
            <div style="font-size:24px">${s.icon}</div>
            <div style="font-size:22px;font-weight:900;color:#ff6b9d">${s.val}</div>
            <div style="font-size:11px;color:rgba(255,255,255,0.5)">${s.label}</div>
          </div>
        `).join('')}
      </div>

      <!-- Share link -->
      <div style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);border-radius:18px;padding:16px;margin-bottom:16px;">
        <h3 style="font-size:14px;font-weight:700;margin-bottom:10px;">📲 Share with Partner</h3>
        <div class="invite-box" id="share-link" onclick="window._copyShareLink()">${window.location.origin}${window.location.pathname}?invite=${GameState.getCoupleCode()}</div>
        <p style="font-size:11px;color:rgba(255,255,255,0.4);margin-top:6px;">Tap to copy invite link 📋</p>
      </div>

      <!-- Danger zone -->
      <div style="margin-bottom:16px;">
        <button onclick="window._resetGame()" style="width:100%;background:rgba(255,50,50,0.15);border:1px solid rgba(255,50,50,0.3);color:rgba(255,100,100,0.8);border-radius:14px;padding:12px;cursor:pointer;font-size:13px;font-weight:700;">🗑️ Reset World (start fresh)</button>
      </div>

    </div>
    ${renderNavBar('profile')}
  </div>`;

  window._copyShareLink = () => {
    const url = `${window.location.origin}${window.location.pathname}?invite=${GameState.getCoupleCode()}`;
    navigator.clipboard?.writeText(url);
    window.showToast('Invite link copied! 💕');
  };

  window._resetGame = () => {
    window.showModal('🗑️ Reset World', `
      <p style="text-align:center;color:rgba(255,255,255,0.7);">This will erase all your garden, creature, and game progress. Are you sure?</p>
    `, [
      { text: '❌ Delete Everything', action: () => {
        GameState.reset();
        window.showToast('World reset 🌱');
        setTimeout(() => window.navigate('landing'), 500);
      }},
      { text: 'Keep Our World 💕', primary: true, action: () => {} }
    ]);
  };
}
