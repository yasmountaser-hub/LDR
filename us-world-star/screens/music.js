import { GameState, CHARS } from '../state.js';
import { renderNavBar } from './nav.js';

const MOODS = [
  { key: 'happy', emoji: '☀️', label: 'Happy', color: '#FFD700', desc: 'Bright & joyful' },
  { key: 'calm', emoji: '🌿', label: 'Calm', color: '#4CAF50', desc: 'Peaceful & gentle' },
  { key: 'sad', emoji: '🌧️', label: 'Sad', color: '#5C9CD4', desc: 'Melancholy & tender' },
  { key: 'romantic', emoji: '🦋', label: 'Romantic', color: '#FF6B9D', desc: 'Soft & loving' },
  { key: 'hyped', emoji: '⚡', label: 'Hyped', color: '#FF9800', desc: 'Energy & excitement' },
  { key: 'cozy', emoji: '🕯️', label: 'Cozy', color: '#9C88FF', desc: 'Warm & comforting' },
  { key: 'nostalgic', emoji: '🌙', label: 'Nostalgic', color: '#78909C', desc: 'Memories & longing' },
  { key: 'healing', emoji: '🌸', label: 'Healing', color: '#E91E8F', desc: 'Soft & restorative' },
];

export function renderMusic(root, params = {}) {
  const shares = GameState.getMusicShares();
  const scores = GameState.getMusicScores();
  const myName = GameState.getMyName();
  const myChar = GameState.getMyCharacter();

  // Sort for leaderboard
  const leaderboard = Object.entries(scores)
    .map(([name, pts]) => ({ name, pts }))
    .sort((a, b) => b.pts - a.pts)
    .slice(0, 10);

  let activeMoodFilter = params.mood || null;

  const filtered = activeMoodFilter ? shares.filter(s => s.mood === activeMoodFilter) : shares;

  root.innerHTML = `
  <div style="height:100vh;overflow-y:auto;color:white;">
    <div class="scroll-content" style="padding:20px;">

      <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
        <button onclick="window.navigate('home')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
        <div style="flex:1">
          <h1 style="font-size:22px;font-weight:900;">Music Space 🎵</h1>
          <p style="color:rgba(255,255,255,0.5);font-size:12px;">Share songs by mood, compete for top curator</p>
        </div>
        <button onclick="window._shareMusic()" style="background:linear-gradient(135deg,#ff6b9d,#c44dff);border:none;color:white;border-radius:50%;width:40px;height:40px;cursor:pointer;font-size:22px;display:flex;align-items:center;justify-content:center;">+</button>
      </div>

      <!-- Mood filter pills -->
      <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;margin-bottom:20px;">
        <div onclick="window._musicFilter(null)" style="flex-shrink:0;padding:8px 16px;border-radius:20px;cursor:pointer;font-size:12px;font-weight:700;background:${!activeMoodFilter?'rgba(255,107,157,0.3)':'rgba(255,255,255,0.08)'};border:1px solid ${!activeMoodFilter?'rgba(255,107,157,0.5)':'rgba(255,255,255,0.12)'};color:${!activeMoodFilter?'#ff6b9d':'rgba(255,255,255,0.7)'};">All 🎵</div>
        ${MOODS.map(m => `
          <div onclick="window._musicFilter('${m.key}')" style="flex-shrink:0;padding:8px 14px;border-radius:20px;cursor:pointer;font-size:12px;font-weight:700;background:${activeMoodFilter===m.key?m.color+'30':'rgba(255,255,255,0.08)'};border:1px solid ${activeMoodFilter===m.key?m.color+'60':'rgba(255,255,255,0.12)'};color:${activeMoodFilter===m.key?m.color:'rgba(255,255,255,0.7)'};">${m.emoji} ${m.label}</div>
        `).join('')}
      </div>

      <!-- Leaderboard -->
      ${leaderboard.length > 0 ? `
        <div style="background:linear-gradient(135deg,rgba(255,215,0,0.1),rgba(255,107,157,0.1));border:1px solid rgba(255,215,0,0.2);border-radius:18px;padding:16px;margin-bottom:20px;">
          <h3 style="font-size:14px;font-weight:800;color:#FFD700;margin-bottom:12px;">🏆 Top Curators</h3>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${leaderboard.map((s, i) => `
              <div style="display:flex;align-items:center;gap:10px;">
                <span style="font-size:16px;width:24px;text-align:center;">${i===0?'🥇':i===1?'🥈':i===2?'🥉':`${i+1}.`}</span>
                <span style="flex:1;font-size:13px;font-weight:700;">${s.name}</span>
                <span style="font-size:13px;color:#FFD700;font-weight:800;">${s.pts} ♥</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Shared songs -->
      ${filtered.length === 0 ? `
        <div style="text-align:center;padding:40px 20px;color:rgba(255,255,255,0.4);">
          <div style="font-size:52px;margin-bottom:12px;">🎵</div>
          <p style="font-size:14px;font-weight:700;">No songs shared yet</p>
          <p style="font-size:13px;margin-top:4px;">Share a song that matches your mood</p>
        </div>
      ` : `
        <div style="display:flex;flex-direction:column;gap:14px;">
          ${filtered.map(s => {
            const mood = MOODS.find(m => m.key === s.mood) || MOODS[0];
            const myChar2 = GameState.getMyCharacter();
            return `
            <div style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);border-radius:20px;padding:16px;">
              <div style="display:flex;align-items:flex-start;gap:12px;">
                <div style="width:52px;height:52px;border-radius:14px;background:${mood.color}20;border:2px solid ${mood.color}40;display:flex;align-items:center;justify-content:center;font-size:28px;flex-shrink:0;">${mood.emoji}</div>
                <div style="flex:1;min-width:0;">
                  <div style="font-size:15px;font-weight:800;margin-bottom:2px;">${s.title}</div>
                  <div style="font-size:13px;color:rgba(255,255,255,0.6);">by ${s.artist}</div>
                  ${s.note ? `<div style="font-size:12px;color:rgba(255,255,255,0.5);margin-top:6px;font-style:italic;">"${s.note}"</div>` : ''}
                  <div style="display:flex;align-items:center;gap:8px;margin-top:8px;">
                    <span style="font-size:11px;background:${mood.color}20;color:${mood.color};border-radius:10px;padding:2px 8px;font-weight:700;">${mood.emoji} ${mood.label}</span>
                    <span style="font-size:11px;color:rgba(255,255,255,0.4);">— ${s.sharedBy}</span>
                  </div>
                </div>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);">
                <button onclick="window._likeShare(${s.id})" style="background:rgba(255,107,157,0.15);border:1px solid rgba(255,107,157,0.3);color:white;border-radius:20px;padding:6px 14px;cursor:pointer;font-size:12px;font-weight:700;transition:all 0.2s;" onmouseover="this.style.background='rgba(255,107,157,0.3)'" onmouseout="this.style.background='rgba(255,107,157,0.15)'">❤️ ${s.likes || 0} vibes</button>
                ${s.link ? `<a href="${s.link}" target="_blank" rel="noopener" style="color:#4dd8ff;font-size:12px;font-weight:700;text-decoration:none;">🔗 Listen</a>` : ''}
                <span style="font-size:11px;color:rgba(255,255,255,0.3);">${formatTime(s.id)}</span>
              </div>
            </div>`;
          }).join('')}
        </div>
      `}

    </div>
    ${renderNavBar('music')}
  </div>`;

  window._musicFilter = (mood) => {
    window.navigate('music', { mood });
  };

  window._likeShare = (id) => {
    const share = GameState.getMusicShares().find(s => s.id === id);
    if (share) {
      GameState.likeMusicShare(id);
      GameState.addMusicScore(share.sharedBy, 1);
      window.showToast('❤️ Vibe added!');
      window.navigate('music', { mood: activeMoodFilter });
    }
  };

  window._shareMusic = () => {
    let selectedMood = 'happy';

    window.showModal('🎵 Share a Song', `
      <div>
        <input id="music-title" class="game-input" placeholder="Song title..." style="margin-bottom:10px;" />
        <input id="music-artist" class="game-input" placeholder="Artist name..." style="margin-bottom:10px;" />
        <input id="music-link" class="game-input" placeholder="Link (optional — Spotify, YouTube...)" style="margin-bottom:10px;" />
        <textarea id="music-note" class="game-input" placeholder="Why this song? (optional)" style="min-height:70px;resize:none;width:100%;margin-bottom:10px;"></textarea>
        <p style="font-size:12px;color:rgba(255,255,255,0.5);margin-bottom:8px;">Mood:</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${MOODS.map(m => `
            <div onclick="window._pickMusicMood('${m.key}')" id="mmood-${m.key}"
              style="padding:6px 12px;border-radius:20px;cursor:pointer;font-size:12px;font-weight:700;background:${m.key==='happy'?m.color+'30':'rgba(255,255,255,0.08)'};border:1px solid ${m.key==='happy'?m.color+'60':'rgba(255,255,255,0.12)'};color:${m.key==='happy'?m.color:'rgba(255,255,255,0.7)'};transition:all 0.2s;">${m.emoji} ${m.label}</div>
          `).join('')}
        </div>
      </div>
    `, [
      { text: '🎵 Share', primary: true, action: () => {
        const title = document.getElementById('music-title')?.value.trim();
        const artist = document.getElementById('music-artist')?.value.trim();
        const link = document.getElementById('music-link')?.value.trim();
        const note = document.getElementById('music-note')?.value.trim();
        if (!title || !artist) { window.showToast('Title and artist needed! 🎵'); return; }
        GameState.addMusicShare({ title, artist, link, note, mood: selectedMood, sharedBy: GameState.getMyName() });
        window.showToast('🎵 Song shared!');
        window.navigate('music');
      }},
      { text: 'Cancel', action: () => {} }
    ]);

    setTimeout(() => {
      window._pickMusicMood = (key) => {
        selectedMood = key;
        MOODS.forEach(m => {
          const el = document.getElementById(`mmood-${m.key}`);
          if (el) {
            el.style.background = m.key === key ? m.color+'30' : 'rgba(255,255,255,0.08)';
            el.style.borderColor = m.key === key ? m.color+'60' : 'rgba(255,255,255,0.12)';
            el.style.color = m.key === key ? m.color : 'rgba(255,255,255,0.7)';
          }
        });
      };
    }, 100);
  };
}

function formatTime(ts) {
  const diff = Date.now() - ts;
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff/60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff/3600000)}h ago`;
  return `${Math.floor(diff/86400000)}d ago`;
}
