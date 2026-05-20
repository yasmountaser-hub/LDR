import { GameState, QUESTS } from '../state.js';
import { renderNavBar } from './nav.js';

export function renderQuests(root, params = {}) {
  const quests = GameState.getQuests();
  const completed = quests.completed || [];
  const streak = quests.streak || 0;

  root.innerHTML = `
  <div style="height:100vh;overflow-y:auto;color:white;">
    <div class="scroll-content" style="padding:20px;">

      <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
        <button onclick="window.navigate('home')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
        <div>
          <h1 style="font-size:22px;font-weight:900;">Daily Quests 🧭</h1>
          <p style="color:rgba(255,255,255,0.6);font-size:12px;">Stay connected every day</p>
        </div>
      </div>

      <!-- Streak -->
      <div style="background:linear-gradient(135deg,rgba(255,200,0,0.2),rgba(255,150,0,0.2));border:1px solid rgba(255,200,0,0.3);border-radius:20px;padding:16px;margin-bottom:20px;display:flex;align-items:center;gap:14px;">
        <div style="font-size:40px">🔥</div>
        <div>
          <div style="font-size:22px;font-weight:900;color:#FFD700">${streak} Day Streak</div>
          <div style="font-size:12px;color:rgba(255,255,255,0.6);">${streak > 0 ? 'Keep it up! You\'re amazing together 💕' : 'Complete a quest to start your streak!'}</div>
        </div>
      </div>

      <!-- Progress -->
      <div style="background:rgba(255,255,255,0.08);border-radius:16px;padding:14px;margin-bottom:20px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
          <span style="font-size:13px;font-weight:700;">Today's Progress</span>
          <span style="font-size:13px;color:#ff6b9d;font-weight:700;">${completed.length}/${QUESTS.length}</span>
        </div>
        <div style="background:rgba(255,255,255,0.1);border-radius:10px;height:8px;">
          <div style="width:${Math.min(100,(completed.length/QUESTS.length)*100)}%;background:linear-gradient(90deg,#ff6b9d,#c44dff);border-radius:10px;height:8px;transition:width 0.5s;"></div>
        </div>
      </div>

      <!-- Quest List -->
      <h3 style="font-size:15px;font-weight:700;margin-bottom:12px;">✨ Your Quests</h3>
      <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:20px;">
        ${QUESTS.map(q => {
          const done = completed.includes(q.id);
          return `
          <div style="background:rgba(255,255,255,0.08);border:1px solid ${done?'rgba(100,255,150,0.3)':'rgba(255,255,255,0.12)'};border-radius:18px;padding:14px;transition:all 0.3s;${done?'opacity:0.7':''}" id="quest-${q.id}">
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="font-size:28px">${q.emoji}</div>
              <div style="flex:1">
                <div style="font-size:14px;font-weight:700;${done?'text-decoration:line-through;color:rgba(255,255,255,0.5)':''}">${q.text}</div>
                <div style="font-size:11px;color:rgba(255,255,255,0.5);margin-top:2px;">Reward: ${q.reward} • +${q.xp} XP</div>
              </div>
              ${done
                ? `<div style="background:rgba(100,255,150,0.2);border:1px solid rgba(100,255,150,0.4);border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;font-size:16px;">✅</div>`
                : `<button onclick="window._doQuest('${q.id}')" style="background:linear-gradient(135deg,#ff6b9d,#c44dff);border:none;color:white;border-radius:20px;padding:8px 16px;cursor:pointer;font-size:12px;font-weight:700;white-space:nowrap;">Do it!</button>`
              }
            </div>
          </div>`;
        }).join('')}
      </div>

      <!-- Unlockables -->
      <div style="background:rgba(255,255,255,0.08);border-radius:18px;padding:16px;margin-bottom:16px;">
        <h3 style="font-size:14px;font-weight:700;margin-bottom:12px;">🎁 Quest Rewards</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          ${['New outfit style 👗','Garden plant unlock 🌻','Memory jar item 📸','World color theme 🌈','Mini-game unlock 🎮','Creature gift 🎀'].map((r, i) => `
            <div style="background:rgba(255,255,255,0.06);border-radius:12px;padding:10px;text-align:center;font-size:12px;color:${completed.length > i ? 'white' : 'rgba(255,255,255,0.3)'};">
              ${completed.length > i ? '' : '🔒 '} ${r}
            </div>
          `).join('')}
        </div>
      </div>

    </div>
    ${renderNavBar('quests')}
  </div>`;

  window._doQuest = (id) => {
    const text = QUESTS.find(q => q.id === id)?.text || '';
    window.showModal(`🧭 Complete Quest`, `
      <div style="text-align:center;">
        <p style="font-size:16px;margin-bottom:16px;">Ready to complete:</p>
        <p style="font-size:15px;font-weight:700;color:#ff6b9d;">"${text}"</p>
        <div style="margin-top:16px;">
          <textarea id="quest-response" class="game-input" placeholder="Type your response or note (optional)..." style="min-height:80px;resize:none;"></textarea>
        </div>
      </div>
    `, [
      { text: '✅ Complete!', primary: true, action: () => {
        const response = document.getElementById('quest-response')?.value.trim();
        GameState.completeQuest(id);
        if (response) {
          GameState.addMessage({ type: 'quest', from: GameState.getMyName(), text: response, emoji: '🧭', questId: id });
        }
        window.showToast('🎉 Quest complete! Streak extended!');
        window.navigate('quests');
      }},
      { text: 'Not now', action: () => {} }
    ]);
  };
}
