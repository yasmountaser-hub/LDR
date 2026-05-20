import { GameState, CHARS } from '../state.js';
import { renderNavBar } from './nav.js';

export function renderMessages(root, params = {}) {
  const messages = GameState.getMessages();
  const myName = GameState.getMyName();
  const partnerName = GameState.getPartnerName();
  const myChar = GameState.getMyCharacter();
  const partnerChar = GameState.getPartnerCharacter();
  GameState.markMessagesRead();

  root.innerHTML = `
  <div style="height:100vh;overflow-y:auto;color:white;">
    <div style="padding:20px;">

      <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
        <button onclick="window.navigate('home')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
        <div>
          <h1 style="font-size:22px;font-weight:900;">Secret Notes 💌</h1>
          <p style="color:rgba(255,255,255,0.6);font-size:12px;">Hidden messages just for you two</p>
        </div>
        <button onclick="window._newNote()" style="margin-left:auto;background:linear-gradient(135deg,#ff6b9d,#c44dff);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:20px;">+</button>
      </div>

      <!-- Message tabs -->
      <div style="display:flex;gap:10px;margin-bottom:20px;overflow-x:auto;">
        ${['All 💌','Notes 🍃','Quests 🧭','Garden 🌱'].map((tab,i) => `
          <div id="tab-${i}" onclick="window._filterTab(${i})" style="flex-shrink:0;padding:8px 18px;border-radius:20px;cursor:pointer;font-size:12px;font-weight:700;background:${i===0?'rgba(255,107,157,0.3)':'rgba(255,255,255,0.08)'};border:1px solid ${i===0?'rgba(255,107,157,0.5)':'rgba(255,255,255,0.12)'};color:${i===0?'#ff6b9d':'rgba(255,255,255,0.7)'};transition:all 0.2s;">${tab}</div>
        `).join('')}
      </div>

      <!-- Message list -->
      <div id="messages-list" style="display:flex;flex-direction:column;gap:12px;padding-bottom:100px;">
        ${messages.length === 0 ?
          `<div style="text-align:center;padding:40px 20px;color:rgba(255,255,255,0.4);">
            <div style="font-size:48px;margin-bottom:12px;">💌</div>
            <p style="font-size:15px;font-weight:700;">No messages yet</p>
            <p style="font-size:13px;margin-top:4px;">Hide your first secret note!</p>
          </div>` :
          [...messages].reverse().map(m => renderMessage(m, myName, partnerName, myChar, partnerChar)).join('')
        }
      </div>
    </div>
    ${renderNavBar('home')}
  </div>`;

  // Filter function
  const allMessages = messages;
  window._filterTab = (tabIdx) => {
    const typeMap = { 0: null, 1: 'note', 2: 'quest', 3: 'garden_note' };
    const type = typeMap[tabIdx];
    const filtered = type ? allMessages.filter(m => m.type === type) : allMessages;
    const list = document.getElementById('messages-list');
    if (list) {
      list.innerHTML = filtered.length === 0 ?
        '<div style="text-align:center;padding:40px 20px;color:rgba(255,255,255,0.4);"><div style="font-size:48px">💌</div><p>No messages of this type</p></div>' :
        [...filtered].reverse().map(m => renderMessage(m, myName, partnerName, myChar, partnerChar)).join('');
    }
    // Update tab styles
    [0,1,2,3].forEach(i => {
      const t = document.getElementById(`tab-${i}`);
      if (t) {
        t.style.background = i===tabIdx?'rgba(255,107,157,0.3)':'rgba(255,255,255,0.08)';
        t.style.borderColor = i===tabIdx?'rgba(255,107,157,0.5)':'rgba(255,255,255,0.12)';
        t.style.color = i===tabIdx?'#ff6b9d':'rgba(255,255,255,0.7)';
      }
    });
  };

  window._newNote = () => {
    window.showModal('💌 Write a Secret Note', `
      <div>
        <div style="display:flex;gap:10px;margin-bottom:12px;">
          ${['💌','🌸','💕','🌟','🎵','🍃','✨','💎'].map(e => `<span onclick="document.getElementById('note-emoji').value='${e}'" style="font-size:24px;cursor:pointer;">${e}</span>`).join('')}
        </div>
        <input id="note-emoji" class="game-input" placeholder="Emoji..." value="💌" style="width:80px;text-align:center;margin-bottom:10px;" />
        <textarea id="note-text" class="game-input" placeholder="Write your secret message..." style="min-height:100px;resize:none;width:100%;"></textarea>
      </div>
    `, [
      { text: '🌿 Hide Note', primary: true, action: () => {
        const text = document.getElementById('note-text')?.value.trim();
        const emoji = document.getElementById('note-emoji')?.value || '💌';
        if (!text) { window.showToast('Write something! 💕'); return; }
        GameState.addMessage({ type: 'note', from: GameState.getMyName(), text, emoji });
        window.showToast('💌 Note hidden! Your partner can find it!');
        window.navigate('messages');
      }},
      { text: 'Cancel', action: () => {} }
    ]);
  };
}

function renderMessage(msg, myName, partnerName, myChar, partnerChar) {
  const isMe = msg.from === myName;
  const char = isMe ? myChar : partnerChar;
  const timeAgo = formatTime(msg.id);
  const typeLabels = { note: 'Secret Note 🌿', quest: 'Quest Complete 🧭', garden_note: 'Garden Note 🌱' };
  const typeLabel = typeLabels[msg.type] || 'Message';

  return `
  <div style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);border-radius:18px;padding:14px;">
    <div style="display:flex;align-items:flex-start;gap:10px;">
      <img src="${CHARS[char]}" style="width:36px;height:36px;object-fit:contain;flex-shrink:0;" />
      <div style="flex:1">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
          <span style="font-size:12px;font-weight:700;color:#ff6b9d;">${msg.from}</span>
          <span style="font-size:11px;color:rgba(255,255,255,0.4);">${timeAgo}</span>
        </div>
        <div style="font-size:14px;">${msg.emoji || '💌'} ${msg.text}</div>
        <div style="font-size:10px;color:rgba(255,255,255,0.4);margin-top:4px;">${typeLabel}</div>
      </div>
    </div>
  </div>`;
}

function formatTime(ts) {
  const diff = Date.now() - ts;
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff/60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff/3600000)}h ago`;
  return `${Math.floor(diff/86400000)}d ago`;
}
