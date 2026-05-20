import { GameState } from '../state.js';
import { renderNavBar } from './nav.js';

const MOODS = [
  { emoji: '😊', label: 'Happy' },
  { emoji: '😌', label: 'Calm' },
  { emoji: '😔', label: 'Sad' },
  { emoji: '😤', label: 'Frustrated' },
  { emoji: '😴', label: 'Tired' },
  { emoji: '🥰', label: 'Loved' },
  { emoji: '😰', label: 'Anxious' },
  { emoji: '🌟', label: 'Hopeful' },
];

const PROMPTS = [
  'What made you smile today?',
  'One thing you\'re grateful for right now...',
  'Something that felt hard today, but you got through it...',
  'A moment that felt safe and quiet...',
  'What would you tell your past self today?',
  'Three tiny beautiful things you noticed...',
  'What did your body need today?',
  'A thought you want to let go of...',
  'Something you did that was enough, even if small...',
  'How is your heart feeling right now?',
  'What do you want your partner to know today?',
  'One word that describes today...',
  'Something you\'re looking forward to...',
  'A small act of kindness you gave or received...',
  'What drained you today, and what refilled you?',
];

export function renderJournal(root, params = {}) {
  if (params.view === 'write') { renderWriteEntry(root, params); return; }
  if (params.view === 'read') { renderReadEntry(root, params); return; }

  const entries = GameState.getJournal();

  root.innerHTML = `
  <div style="height:100vh;overflow-y:auto;color:white;">
    <div class="scroll-content" style="padding:20px;">

      <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
        <button onclick="window.navigate('home')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
        <div style="flex:1">
          <h1 style="font-size:22px;font-weight:900;">My Journal 📒</h1>
          <p style="color:rgba(255,255,255,0.5);font-size:12px;">A safe space, just for you</p>
        </div>
        <button onclick="window.navigate('journal',{view:'write'})" style="background:linear-gradient(135deg,#ff6b9d,#c44dff);border:none;color:white;border-radius:50%;width:40px;height:40px;cursor:pointer;font-size:22px;display:flex;align-items:center;justify-content:center;">+</button>
      </div>

      <!-- Gentle nudge -->
      <div style="background:linear-gradient(135deg,rgba(255,107,157,0.15),rgba(196,77,255,0.15));border:1px solid rgba(255,107,157,0.2);border-radius:18px;padding:16px;margin-bottom:20px;">
        <p style="font-size:13px;color:rgba(255,255,255,0.8);line-height:1.6;">✨ <em>Your feelings are valid, always. There's no right way to journal — even one word counts.</em></p>
        <button onclick="window.navigate('journal',{view:'write',prompted:true})" style="margin-top:10px;background:rgba(255,107,157,0.3);border:1px solid rgba(255,107,157,0.4);color:white;border-radius:20px;padding:8px 18px;cursor:pointer;font-size:12px;font-weight:700;">💬 Give me a prompt</button>
      </div>

      ${entries.length === 0 ? `
        <div style="text-align:center;padding:40px 20px;color:rgba(255,255,255,0.4);">
          <div style="font-size:56px;margin-bottom:12px;">📒</div>
          <p style="font-size:15px;font-weight:700;margin-bottom:6px;">Your journal is empty</p>
          <p style="font-size:13px;">Every entry, big or small, is a gift to your future self.</p>
        </div>
      ` : `
        <h3 style="font-size:14px;font-weight:700;color:rgba(255,255,255,0.6);margin-bottom:12px;">YOUR ENTRIES</h3>
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${entries.map(e => `
            <div onclick="window.navigate('journal',{view:'read',entryId:${e.id}})"
              style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);border-radius:18px;padding:16px;cursor:pointer;transition:all 0.2s;"
              onmouseover="this.style.background='rgba(255,255,255,0.12)'" onmouseout="this.style.background='rgba(255,255,255,0.08)'">
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
                <span style="font-size:28px;">${e.moodEmoji || '📒'}</span>
                <div style="flex:1">
                  <div style="font-size:13px;font-weight:700;">${e.moodLabel || 'Entry'}</div>
                  <div style="font-size:11px;color:rgba(255,255,255,0.4);">${formatDate(e.id)}</div>
                </div>
                <div style="font-size:20px;color:rgba(255,255,255,0.3);">›</div>
              </div>
              <p style="font-size:13px;color:rgba(255,255,255,0.7);line-height:1.5;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;">${e.text}</p>
            </div>
          `).join('')}
        </div>
      `}

    </div>
    ${renderNavBar('journal')}
  </div>`;
}

function renderWriteEntry(root, params) {
  const prompt = params.prompted ? PROMPTS[Math.floor(Math.random() * PROMPTS.length)] : null;
  let selectedMood = null;

  root.innerHTML = `
  <div style="height:100vh;overflow-y:auto;color:white;">
    <div style="padding:20px;padding-bottom:100px;">

      <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
        <button onclick="window.navigate('journal')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
        <h1 style="font-size:20px;font-weight:900;">New Entry 📝</h1>
      </div>

      <!-- Mood picker -->
      <p style="font-size:13px;color:rgba(255,255,255,0.6);margin-bottom:10px;">How are you feeling?</p>
      <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;margin-bottom:20px;" id="mood-row">
        ${MOODS.map((m, i) => `
          <div onclick="window._pickJournalMood(${i})" id="jmood-${i}"
            style="flex-shrink:0;display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 12px;border-radius:14px;cursor:pointer;background:rgba(255,255,255,0.06);border:2px solid rgba(255,255,255,0.1);transition:all 0.2s;">
            <span style="font-size:26px;">${m.emoji}</span>
            <span style="font-size:10px;color:rgba(255,255,255,0.6);">${m.label}</span>
          </div>
        `).join('')}
      </div>

      ${prompt ? `
        <div style="background:rgba(196,77,255,0.15);border:1px solid rgba(196,77,255,0.3);border-radius:14px;padding:14px;margin-bottom:16px;">
          <p style="font-size:13px;color:rgba(255,255,255,0.8);font-style:italic;">"${prompt}"</p>
        </div>
      ` : ''}

      <textarea id="journal-text" class="game-input"
        placeholder="${prompt || 'Write anything... no rules here. Even \'I don\'t know what to write\' is a start.'}"
        style="min-height:200px;resize:none;width:100%;line-height:1.7;font-size:15px;"></textarea>

      <button onclick="window._saveJournal()" class="btn-primary" style="width:100%;margin-top:16px;font-size:16px;">
        💾 Save Entry
      </button>
      <button onclick="window.navigate('journal',{view:'write',prompted:true})" class="btn-secondary" style="width:100%;margin-top:10px;font-size:13px;">
        ✨ Different prompt
      </button>

    </div>
    ${renderNavBar('journal')}
  </div>`;

  window._pickJournalMood = (i) => {
    selectedMood = MOODS[i];
    MOODS.forEach((_, j) => {
      const el = document.getElementById(`jmood-${j}`);
      if (el) {
        el.style.background = j === i ? 'rgba(255,107,157,0.25)' : 'rgba(255,255,255,0.06)';
        el.style.borderColor = j === i ? '#ff6b9d' : 'rgba(255,255,255,0.1)';
      }
    });
  };

  window._saveJournal = () => {
    const text = document.getElementById('journal-text')?.value.trim();
    if (!text) { window.showToast('Write something, even one word! 💕'); return; }
    GameState.addJournalEntry({
      text,
      moodEmoji: selectedMood?.emoji || '📒',
      moodLabel: selectedMood?.label || 'Feeling',
      prompt: prompt || null
    });
    window.showToast('💾 Entry saved ✨');
    window.navigate('journal');
  };
}

function renderReadEntry(root, params) {
  const entries = GameState.getJournal();
  const entry = entries.find(e => e.id === params.entryId);
  if (!entry) { window.navigate('journal'); return; }

  root.innerHTML = `
  <div style="height:100vh;overflow-y:auto;color:white;">
    <div style="padding:20px;padding-bottom:100px;">

      <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px;">
        <button onclick="window.navigate('journal')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
        <div style="flex:1">
          <h1 style="font-size:18px;font-weight:900;">${entry.moodEmoji} ${entry.moodLabel}</h1>
          <p style="font-size:12px;color:rgba(255,255,255,0.4);">${formatDate(entry.id)}</p>
        </div>
        <button onclick="window._deleteJournalEntry(${entry.id})" style="background:rgba(255,50,50,0.15);border:1px solid rgba(255,50,50,0.3);color:rgba(255,100,100,0.8);border-radius:10px;padding:6px 12px;cursor:pointer;font-size:12px;font-weight:700;">Delete</button>
      </div>

      ${entry.prompt ? `
        <div style="background:rgba(196,77,255,0.1);border-left:3px solid rgba(196,77,255,0.4);border-radius:0 12px 12px 0;padding:12px 14px;margin-bottom:20px;">
          <p style="font-size:12px;color:rgba(255,255,255,0.5);font-style:italic;">"${entry.prompt}"</p>
        </div>
      ` : ''}

      <div style="background:rgba(255,255,255,0.06);border-radius:18px;padding:20px;line-height:1.8;font-size:15px;color:rgba(255,255,255,0.9);">
        ${entry.text.replace(/\n/g, '<br>')}
      </div>

    </div>
    ${renderNavBar('journal')}
  </div>`;

  window._deleteJournalEntry = (id) => {
    window.showModal('🗑️ Delete Entry', '<p style="text-align:center;color:rgba(255,255,255,0.7)">Remove this journal entry?</p>', [
      { text: '🗑️ Delete', action: () => { GameState.deleteJournalEntry(id); window.navigate('journal'); } },
      { text: 'Keep it 💕', primary: true, action: () => {} }
    ]);
  };
}

function formatDate(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}
