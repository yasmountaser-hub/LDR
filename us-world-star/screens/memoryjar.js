import { GameState, CHARS } from '../state.js';
import { renderNavBar } from './nav.js';

const JAR_EMOJIS = ['💕','🌸','⭐','🎵','🌈','🦋','🌙','✨','💎','🍀','🎨','💌','🌻','🔥','🧩'];

export function renderMemoryJar(root, params = {}) {
  const memories = GameState.getMemoryJar();

  root.innerHTML = `
  <div style="height:100vh;overflow-y:auto;color:white;">
    <div class="scroll-content" style="padding:20px;">

      <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
        <button onclick="window.navigate('home')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
        <div style="flex:1">
          <h1 style="font-size:22px;font-weight:900;">Memory Jar 🫙</h1>
          <p style="color:rgba(255,255,255,0.5);font-size:12px;">Little moments worth keeping forever</p>
        </div>
        <button onclick="window._addMemory()" style="background:linear-gradient(135deg,#ff6b9d,#c44dff);border:none;color:white;border-radius:50%;width:40px;height:40px;cursor:pointer;font-size:22px;display:flex;align-items:center;justify-content:center;">+</button>
      </div>

      <!-- Jar visual -->
      <div style="text-align:center;margin-bottom:24px;">
        <div style="display:inline-block;position:relative;">
          <div style="font-size:80px;line-height:1;">🫙</div>
          <div style="position:absolute;top:20px;left:50%;transform:translateX(-50%);font-size:13px;font-weight:800;color:#ff6b9d;white-space:nowrap;">${memories.length} memories</div>
        </div>
        <p style="font-size:12px;color:rgba(255,255,255,0.4);margin-top:8px;">Shake the jar to relive a random memory ✨</p>
        <button onclick="window._randomMemory()" style="margin-top:8px;background:rgba(255,107,157,0.2);border:1px solid rgba(255,107,157,0.3);color:white;border-radius:20px;padding:8px 20px;cursor:pointer;font-size:12px;font-weight:700;">🎲 Surprise me</button>
      </div>

      ${memories.length === 0 ? `
        <div style="text-align:center;padding:40px 20px;color:rgba(255,255,255,0.4);">
          <div style="font-size:48px;margin-bottom:12px;">🫙</div>
          <p style="font-size:15px;font-weight:700;margin-bottom:6px;">The jar is empty</p>
          <p style="font-size:13px;">Add your first memory — even the tiniest one counts.</p>
        </div>
      ` : `
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${memories.map(m => `
            <div style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);border-radius:20px;padding:16px;position:relative;">
              <div style="display:flex;align-items:flex-start;gap:12px;">
                <div style="font-size:36px;flex-shrink:0;">${m.emoji || '💕'}</div>
                <div style="flex:1;">
                  <p style="font-size:14px;line-height:1.6;color:rgba(255,255,255,0.9);">${m.text}</p>
                  <div style="display:flex;align-items:center;gap:8px;margin-top:8px;">
                    <span style="font-size:11px;color:rgba(255,255,255,0.4);">${formatDate(m.id)}</span>
                    ${m.from ? `<span style="font-size:11px;color:#ff6b9d;font-weight:700;">— ${m.from}</span>` : ''}
                  </div>
                </div>
                <button onclick="window._deleteMemory(${m.id})" style="background:none;border:none;color:rgba(255,255,255,0.2);cursor:pointer;font-size:16px;padding:4px;flex-shrink:0;" title="Remove">✕</button>
              </div>
            </div>
          `).join('')}
        </div>
      `}

    </div>
    ${renderNavBar('journal')}
  </div>`;

  window._addMemory = () => {
    let chosenEmoji = '💕';
    window.showModal('🫙 Add a Memory', `
      <div>
        <p style="font-size:13px;color:rgba(255,255,255,0.6);margin-bottom:10px;">Pick an emoji for this memory:</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
          ${JAR_EMOJIS.map(e => `<span onclick="document.getElementById('mem-emoji').value='${e}';window._jarEmojiPick('${e}')" style="font-size:24px;cursor:pointer;padding:4px;border-radius:8px;transition:all 0.2s;" id="jemoji-${e}">${e}</span>`).join('')}
        </div>
        <input id="mem-emoji" value="💕" style="display:none;" />
        <textarea id="mem-text" class="game-input" placeholder="A moment worth keeping... even 'we laughed so hard tonight' is perfect." style="min-height:100px;resize:none;width:100%;"></textarea>
      </div>
    `, [
      { text: '🫙 Add to Jar', primary: true, action: () => {
        const text = document.getElementById('mem-text')?.value.trim();
        const emoji = document.getElementById('mem-emoji')?.value || '💕';
        if (!text) { window.showToast('Add something! 💕'); return; }
        GameState.addMemory({ text, emoji, from: GameState.getMyName() });
        window.showToast('✨ Memory added to the jar!');
        window.navigate('memoryjar');
      }},
      { text: 'Cancel', action: () => {} }
    ]);

    setTimeout(() => {
      window._jarEmojiPick = (e) => {
        JAR_EMOJIS.forEach(em => {
          const el = document.getElementById(`jemoji-${em}`);
          if (el) el.style.background = em === e ? 'rgba(255,107,157,0.3)' : 'transparent';
        });
      };
    }, 100);
  };

  window._deleteMemory = (id) => {
    GameState.deleteMemory(id);
    window.showToast('Memory removed');
    window.navigate('memoryjar');
  };

  window._randomMemory = () => {
    const mems = GameState.getMemoryJar();
    if (mems.length === 0) { window.showToast('Add some memories first! 🫙'); return; }
    const m = mems[Math.floor(Math.random() * mems.length)];
    window.showModal(`${m.emoji || '💕'} A Memory`, `
      <div style="text-align:center;">
        <div style="font-size:48px;margin-bottom:12px;">${m.emoji || '💕'}</div>
        <p style="font-size:15px;line-height:1.7;color:rgba(255,255,255,0.9);">"${m.text}"</p>
        <p style="font-size:12px;color:rgba(255,255,255,0.4);margin-top:12px;">${formatDate(m.id)}${m.from ? ` · ${m.from}` : ''}</p>
      </div>
    `, [{ text: '💕 Close', primary: true, action: () => {} }]);
  };
}

function formatDate(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
