import { GameState, CHARS } from '../state.js';
import { renderNavBar } from './nav.js';

const QUICK_SENDS = [
  { text: 'Safe with you 🫂', emoji: '🫂' },
  { text: 'Thinking of you 💭', emoji: '💭' },
  { text: 'Miss you 💕', emoji: '💕' },
  { text: 'You\'re doing great 🌟', emoji: '🌟' },
  { text: 'I\'m here 🤍', emoji: '🤍' },
];

const THERAPY_PROMPTS = [
  'Tell me one small thing that happened today',
  'What does your body feel like right now?',
  'Share one thing you\'re proud of this week',
  'What would feel like comfort right now?',
  'Describe your mood as a weather report',
  'What do you wish I understood about today?',
  'One thing that made you feel safe lately',
];

const REACTIONS = ['❤️','😂','😢','😮','🫂','✨'];

export function renderChat(root, params = {}) {
  const messages = GameState.getMessages().filter(m => m.type === 'chat' || !m.type);
  const myName = GameState.getMyName();
  const partnerName = GameState.getPartnerName();
  const myChar = GameState.getMyCharacter();
  const partnerChar = GameState.getPartnerCharacter();

  root.innerHTML = `
  <div style="height:100vh;display:flex;flex-direction:column;color:white;">

    <!-- Header -->
    <div style="padding:16px 20px 12px;background:rgba(15,5,30,0.8);backdrop-filter:blur(20px);border-bottom:1px solid rgba(255,255,255,0.08);flex-shrink:0;">
      <div style="display:flex;align-items:center;gap:12px;">
        <button onclick="window.navigate('home')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;flex-shrink:0;">←</button>
        <div style="display:flex;align-items:center;gap:-8px;">
          <img src="${CHARS[myChar]}" style="width:36px;height:36px;object-fit:contain;" />
          <img src="${CHARS[partnerChar]}" style="width:36px;height:36px;object-fit:contain;margin-left:-8px;" />
        </div>
        <div style="flex:1">
          <div style="font-size:15px;font-weight:800;">${myName} & ${partnerName}</div>
          <div style="font-size:11px;color:rgba(255,255,255,0.5);">💕 Love Space Chat</div>
        </div>
        <button onclick="window._showTherapyPrompt()" title="Therapy prompt" style="background:rgba(196,77,255,0.2);border:1px solid rgba(196,77,255,0.3);color:white;border-radius:20px;padding:6px 12px;cursor:pointer;font-size:11px;font-weight:700;">💬 Prompt</button>
      </div>
    </div>

    <!-- Quick sends -->
    <div style="padding:10px 16px;background:rgba(0,0,0,0.2);overflow-x:auto;display:flex;gap:8px;flex-shrink:0;border-bottom:1px solid rgba(255,255,255,0.05);">
      ${QUICK_SENDS.map(q => `
        <button onclick="window._quickSend('${q.text.replace(/'/g,"\\'")}','${q.emoji}')"
          style="flex-shrink:0;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);color:white;border-radius:20px;padding:6px 14px;cursor:pointer;font-size:12px;font-weight:600;white-space:nowrap;transition:all 0.2s;"
          onmouseover="this.style.background='rgba(255,107,157,0.2)'" onmouseout="this.style.background='rgba(255,255,255,0.08)'">${q.emoji} ${q.text}</button>
      `).join('')}
    </div>

    <!-- Messages -->
    <div id="chat-messages" style="flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;">
      ${messages.length === 0 ? `
        <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;color:rgba(255,255,255,0.4);text-align:center;padding:40px;">
          <div style="font-size:52px;margin-bottom:12px;">💌</div>
          <p style="font-size:14px;font-weight:700;">Say hello 👋</p>
          <p style="font-size:12px;margin-top:4px;">Use the quick sends above or type your own message</p>
        </div>
      ` : renderMessages(messages, myName, myChar, partnerChar)}
    </div>

    <!-- Input area -->
    <div style="padding:12px 16px;background:rgba(15,5,30,0.95);border-top:1px solid rgba(255,255,255,0.08);flex-shrink:0;padding-bottom:max(12px,env(safe-area-inset-bottom));">
      <div style="display:flex;gap:10px;align-items:flex-end;">
        <div style="flex:1;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);border-radius:20px;padding:10px 16px;display:flex;align-items:center;gap:8px;">
          <textarea id="chat-input" placeholder="Say something... 💕"
            style="flex:1;background:none;border:none;color:white;font-family:'Nunito',sans-serif;font-size:14px;outline:none;resize:none;max-height:100px;line-height:1.4;"
            rows="1" oninput="this.style.height='auto';this.style.height=this.scrollHeight+'px'"></textarea>
        </div>
        <button onclick="window._sendChat()" style="background:linear-gradient(135deg,#ff6b9d,#c44dff);border:none;color:white;border-radius:50%;width:44px;height:44px;cursor:pointer;font-size:20px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">➤</button>
      </div>
    </div>

  </div>`;

  // Auto-scroll to bottom
  setTimeout(() => {
    const msgs = document.getElementById('chat-messages');
    if (msgs) msgs.scrollTop = msgs.scrollHeight;
  }, 50);

  // Enter to send
  document.getElementById('chat-input')?.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); window._sendChat(); }
  });

  window._sendChat = () => {
    const input = document.getElementById('chat-input');
    const text = input?.value.trim();
    if (!text) return;
    GameState.addMessage({ type: 'chat', from: myName, text, emoji: '💬' });
    if (input) { input.value = ''; input.style.height = 'auto'; }
    // Re-render messages
    const container = document.getElementById('chat-messages');
    if (container) {
      const allMsgs = GameState.getMessages().filter(m => m.type === 'chat' || !m.type);
      container.innerHTML = renderMessages(allMsgs, myName, myChar, partnerChar);
      setTimeout(() => container.scrollTop = container.scrollHeight, 50);
    }
  };

  window._quickSend = (text, emoji) => {
    GameState.addMessage({ type: 'chat', from: myName, text, emoji });
    const container = document.getElementById('chat-messages');
    if (container) {
      const allMsgs = GameState.getMessages().filter(m => m.type === 'chat' || !m.type);
      container.innerHTML = renderMessages(allMsgs, myName, myChar, partnerChar);
      setTimeout(() => container.scrollTop = container.scrollHeight, 50);
    }
    window.showToast(`${emoji} Sent!`);
  };

  window._showTherapyPrompt = () => {
    const prompt = THERAPY_PROMPTS[Math.floor(Math.random() * THERAPY_PROMPTS.length)];
    window.showModal('💬 Conversation Starter', `
      <div style="text-align:center;">
        <div style="font-size:40px;margin-bottom:12px;">💬</div>
        <p style="font-size:15px;color:rgba(255,255,255,0.8);line-height:1.6;font-style:italic;">"${prompt}"</p>
        <p style="font-size:12px;color:rgba(255,255,255,0.4);margin-top:12px;">Ask your partner this, or answer it yourself</p>
      </div>
    `, [
      { text: '📋 Use this prompt', primary: true, action: () => {
        const input = document.getElementById('chat-input');
        if (input) { input.value = prompt; input.focus(); }
      }},
      { text: 'Another one', action: () => window._showTherapyPrompt() }
    ]);
  };

  window._reactToMsg = (id, emoji) => {
    const msgs = document.querySelectorAll('.chat-reaction-bar');
    msgs.forEach(m => m.style.display = 'none');
    // Store reaction
    const messages = GameState.getMessages();
    const msg = messages.find(m => m.id === id);
    if (msg) { msg.reaction = emoji; GameState.set('messages', messages); }
    window.showToast(`${emoji} Reacted!`);
    window.navigate('chat');
  };
}

function renderMessages(messages, myName, myChar, partnerChar) {
  const sorted = [...messages].slice(-100); // last 100 messages
  return sorted.map((m, idx) => {
    const isMe = m.from === myName;
    const char = isMe ? myChar : partnerChar;
    const showTime = idx === 0 || sorted[idx-1]?.from !== m.from;
    return `
    <div style="display:flex;flex-direction:column;align-items:${isMe ? 'flex-end' : 'flex-start'};">
      ${showTime ? `
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
          ${!isMe ? `<img src="${CHARS[char]}" style="width:22px;height:22px;object-fit:contain;" />` : ''}
          <span style="font-size:11px;color:rgba(255,255,255,0.4);">${m.from}</span>
          ${isMe ? `<img src="${CHARS[char]}" style="width:22px;height:22px;object-fit:contain;" />` : ''}
        </div>
      ` : ''}
      <div style="position:relative;max-width:75%;">
        <div onclick="window._toggleReact(${m.id})"
          style="background:${isMe ? 'linear-gradient(135deg,#ff6b9d,#c44dff)' : 'rgba(255,255,255,0.12)'};
            border-radius:${isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px'};
            padding:10px 14px;cursor:pointer;transition:all 0.2s;word-break:break-word;">
          <p style="font-size:14px;line-height:1.5;margin:0;">${m.text}</p>
        </div>
        ${m.reaction ? `<div style="font-size:16px;position:absolute;bottom:-8px;${isMe?'left':'right'}:4px;">${m.reaction}</div>` : ''}
        <div id="react-bar-${m.id}" style="display:none;position:absolute;${isMe?'right':'left'}:0;bottom:-48px;background:rgba(20,10,40,0.95);border:1px solid rgba(255,255,255,0.15);border-radius:30px;padding:6px 10px;display:none;gap:8px;z-index:10;white-space:nowrap;">
          ${REACTIONS.map(r => `<span onclick="event.stopPropagation();window._reactToMsg(${m.id},'${r}')" style="font-size:20px;cursor:pointer;padding:2px;">${r}</span>`).join('')}
        </div>
      </div>
      <div style="font-size:10px;color:rgba(255,255,255,0.3);margin-top:3px;">${formatTime(m.id)}</div>
    </div>`;
  }).join('');
}

window._toggleReact = (id) => {
  const bar = document.getElementById(`react-bar-${id}`);
  if (bar) {
    const isVisible = bar.style.display === 'flex';
    document.querySelectorAll('[id^="react-bar-"]').forEach(b => b.style.display = 'none');
    bar.style.display = isVisible ? 'none' : 'flex';
  }
};

function formatTime(ts) {
  const d = new Date(ts);
  const h = d.getHours(), m = d.getMinutes().toString().padStart(2,'0');
  const ampm = h >= 12 ? 'pm' : 'am';
  return `${h % 12 || 12}:${m} ${ampm}`;
}
