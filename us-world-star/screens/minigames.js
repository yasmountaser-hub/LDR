import { GameState } from '../state.js';
import { renderNavBar } from './nav.js';

const MINI_GAMES = [
  { id: 'reaction', name: 'Reaction Duel', icon: '⚡', desc: '10-second speed challenge', color: '#FF9800' },
  { id: 'emoji', name: 'Emoji Guess', icon: '🤔', desc: 'Guess the emoji message', color: '#9C88FF' },
  { id: 'draw', name: 'Quick Draw', icon: '🎨', desc: 'Draw it in 5 seconds!', color: '#FF6B9D' },
  { id: 'memory', name: 'Memory Match', icon: '🃏', desc: 'Find the matching pairs', color: '#FFD700' },
  { id: 'rhythm', name: 'Rhythm Tap', icon: '🎵', desc: 'Tap to the beat!', color: '#4DD8FF' },
  { id: 'racing', name: 'Mini Racing', icon: '🏎️', desc: 'Tap to boost, dodge traffic!', color: '#4CAF50' },
  { id: 'trivia', name: 'Couple Trivia', icon: '💕', desc: 'How well do you know each other?', color: '#FF6B9D' },
];

export function renderMiniGames(root, params = {}) {
  if (params.game) { launchMiniGame(root, params.game); return; }

  root.innerHTML = `
  <div style="height:100vh;overflow-y:auto;color:white;">
    <div class="scroll-content" style="padding:20px;">

      <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
        <button onclick="window.navigate('home')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
        <div>
          <h1 style="font-size:22px;font-weight:900;">Micro Games 🕹️</h1>
          <p style="color:rgba(255,255,255,0.6);font-size:12px;">Fast, fun, low-energy mini-games</p>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:14px;">
        ${MINI_GAMES.map(g => `
          <div class="game-card" onclick="window.navigate('minigames',{game:'${g.id}'})" style="display:flex;align-items:center;gap:14px;padding:18px;">
            <div style="width:56px;height:56px;border-radius:16px;background:${g.color}20;border:2px solid ${g.color}40;display:flex;align-items:center;justify-content:center;font-size:28px;flex-shrink:0;">${g.icon}</div>
            <div style="flex:1">
              <div style="font-size:16px;font-weight:800;">${g.name}</div>
              <div style="font-size:12px;color:rgba(255,255,255,0.5);margin-top:2px;">${g.desc}</div>
            </div>
            <div style="font-size:20px;color:rgba(255,255,255,0.4);">▶</div>
          </div>
        `).join('')}
      </div>

    </div>
    ${renderNavBar('home')}
  </div>`;
}

function launchMiniGame(root, gameId) {
  switch(gameId) {
    case 'reaction': playReaction(root); break;
    case 'emoji': playEmojiGuess(root); break;
    case 'draw': playQuickDraw(root); break;
    case 'memory': playMemoryMatch(root); break;
    case 'rhythm': playRhythm(root); break;
    case 'racing': playMiniRacing(root); break;
    case 'trivia': playCoupleTrivia(root); break;
  }
}

// ===== REACTION DUEL =====
function playReaction(root) {
  let gameState = 'waiting';
  let startTime = 0;
  let scores = [0, 0];
  let currentTurn = 1;
  let timer;
  const myName = GameState.getMyName();
  const partnerName = GameState.getPartnerName();

  function render() {
    const colors = { waiting: '#9C88FF', ready: '#FFD700', go: '#4CAF50', done: '#FF6B9D' };
    const labels = { waiting: 'Get Ready!', ready: '...Wait for it...', go: 'TAP NOW! ⚡', done: 'Round done!' };

    root.innerHTML = `
    <div style="height:100vh;display:flex;flex-direction:column;color:white;padding:20px;">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:20px;">
        <button onclick="window.navigate('minigames')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
        <h1 style="font-size:20px;font-weight:900;">Reaction Duel ⚡</h1>
      </div>

      <div style="display:flex;justify-content:center;gap:20px;margin-bottom:20px;">
        <div style="text-align:center;padding:12px;background:rgba(255,107,157,0.15);border-radius:14px;min-width:80px;">
          <div style="font-size:22px;font-weight:900;color:#ff6b9d;">${scores[0]}</div>
          <div style="font-size:12px;">${myName} 🌸</div>
        </div>
        <div style="text-align:center;padding:12px;background:rgba(77,216,255,0.15);border-radius:14px;min-width:80px;">
          <div style="font-size:22px;font-weight:900;color:#4dd8ff;">${scores[1]}</div>
          <div style="font-size:12px;">${partnerName} 💙</div>
        </div>
      </div>

      <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;">
        <div id="reaction-btn" onclick="window._reactionTap()"
          style="width:200px;height:200px;border-radius:50%;background:${colors[gameState]};display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:18px;font-weight:900;text-align:center;padding:20px;box-shadow:0 0 40px ${colors[gameState]}60;transition:background 0.3s;user-select:none;">
          ${labels[gameState]}
        </div>
        ${gameState === 'done' ? `<p style="margin-top:16px;color:rgba(255,255,255,0.6);font-size:14px;" id="result-text">Round complete!</p>` : ''}
      </div>

      <div style="display:flex;gap:10px;padding-bottom:80px;">
        <button onclick="window._reactionStart()" class="btn-primary" style="flex:1;">${gameState === 'waiting' ? '▶ Start Game' : '🔄 New Round'}</button>
        <button onclick="window.navigate('minigames')" class="btn-secondary" style="flex:1;">Exit</button>
      </div>
      ${renderNavBar('home')}
    </div>`;
  }

  window._reactionStart = () => {
    gameState = 'ready';
    render();
    const delay = 1500 + Math.random() * 3000;
    timer = setTimeout(() => { gameState = 'go'; startTime = Date.now(); render(); }, delay);
  };

  window._reactionTap = () => {
    if (gameState === 'ready') {
      clearTimeout(timer);
      gameState = 'waiting';
      window.showToast('Too early! ⚡ Wait for green!');
      render(); return;
    }
    if (gameState !== 'go') return;
    const elapsed = Date.now() - startTime;
    gameState = 'done';
    scores[currentTurn - 1]++;
    currentTurn = currentTurn === 1 ? 2 : 1;
    render();
    const rt = document.getElementById('result-text');
    if (rt) rt.textContent = `⚡ ${elapsed}ms! ${elapsed < 250 ? 'Supernatural! 🌟' : elapsed < 350 ? 'Lightning fast!' : elapsed < 500 ? 'Great reaction!' : 'Keep practicing!'}`;
  };

  render();
}

// ===== EMOJI GUESS =====
function playEmojiGuess(root) {
  const puzzles = [
    { emojis: '🌹🍷❤️', answer: 'romantic', hint: 'mood / feeling' },
    { emojis: '🌧️😢💧', answer: 'sad', hint: 'emotion' },
    { emojis: '🎂🎉🎈', answer: 'birthday', hint: 'celebration' },
    { emojis: '🌙⭐😴', answer: 'goodnight', hint: 'bedtime' },
    { emojis: '💕🫂😊', answer: 'love hug', hint: 'affection' },
    { emojis: '☕📚🕯️', answer: 'cozy', hint: 'feeling / atmosphere' },
    { emojis: '🏠❤️🔒', answer: 'home is love', hint: 'phrase' },
    { emojis: '🌊🏄✨', answer: 'free', hint: 'feeling' },
    { emojis: '🦋🌸💫', answer: 'magical', hint: 'adjective' },
    { emojis: '🎵❤️🎶', answer: 'love song', hint: 'music + love' },
    { emojis: '🌅☀️🌄', answer: 'sunrise', hint: 'time of day' },
    { emojis: '🌿🧘💚', answer: 'peaceful', hint: 'state of mind' },
  ];
  let current = Math.floor(Math.random() * puzzles.length);
  let score = 0;

  function render() {
    const p = puzzles[current];
    root.innerHTML = `
    <div style="height:100vh;overflow-y:auto;color:white;">
      <div style="padding:20px;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:20px;">
          <button onclick="window.navigate('minigames')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
          <h1 style="font-size:20px;font-weight:900;">Emoji Guess 🤔</h1>
          <div style="margin-left:auto;font-size:14px;color:#FFD700;font-weight:700;">Score: ${score}</div>
        </div>
        <div style="text-align:center;padding:32px;background:rgba(255,255,255,0.08);border-radius:24px;margin-bottom:20px;">
          <div style="font-size:64px;margin-bottom:8px;">${p.emojis}</div>
          <div style="font-size:12px;color:rgba(255,255,255,0.4);">Hint: ${p.hint}</div>
        </div>
        <input id="emoji-guess" class="game-input" placeholder="What does this mean?" style="margin-bottom:12px;" />
        <button onclick="window._emojiCheck()" class="btn-primary" style="width:100%;margin-bottom:10px;">Guess! 🎯</button>
        <button onclick="window._emojiSkip()" class="btn-secondary" style="width:100%;">Show answer</button>
        <p style="text-align:center;margin-top:16px;font-size:12px;color:rgba(255,255,255,0.4);">${current+1} / ${puzzles.length}</p>
      </div>
      ${renderNavBar('home')}
    </div>`;
    document.getElementById('emoji-guess')?.addEventListener('keydown', e => { if(e.key==='Enter') window._emojiCheck(); });
  }

  window._emojiCheck = () => {
    const guess = document.getElementById('emoji-guess')?.value.trim().toLowerCase();
    const correct = puzzles[current].answer.toLowerCase();
    if (!guess) return;
    if (guess.includes(correct) || correct.includes(guess) || correct.split(' ').some(w => guess.includes(w))) {
      score++;
      window.showToast('🎉 Correct! +1');
      current = (current + 1) % puzzles.length;
      render();
    } else {
      window.showToast('Not quite! Try again 🤔');
    }
  };

  window._emojiSkip = () => {
    window.showToast(`Answer: "${puzzles[current].answer}" 💡`);
    setTimeout(() => { current = (current + 1) % puzzles.length; render(); }, 1500);
  };

  render();
}

// ===== QUICK DRAW =====
function playQuickDraw(root) {
  const prompts = ['🐱 Cat', '🏠 House', '🌞 Sun', '💕 Heart', '🌸 Flower', '⭐ Star', '🎵 Music note', '🌈 Rainbow', '🐉 Dragon', '🍕 Pizza', '🦄 Unicorn', '🏔️ Mountain'];
  let currentPrompt = prompts[Math.floor(Math.random() * prompts.length)];
  let drawing = false;
  let timeLeft = 10;
  let timer;
  let lastX, lastY;
  let penColor = '#333';
  let penSize = 4;

  root.innerHTML = `
  <div style="height:100vh;display:flex;flex-direction:column;color:white;padding:16px;">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">
      <button onclick="window.navigate('minigames')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
      <h1 style="font-size:20px;font-weight:900;">Quick Draw 🎨</h1>
      <div id="draw-timer" style="margin-left:auto;font-size:24px;font-weight:900;color:#FFD700;">${timeLeft}s</div>
    </div>
    <div style="text-align:center;margin-bottom:10px;">
      <p style="font-size:13px;color:rgba(255,255,255,0.6);">Draw:</p>
      <p style="font-size:24px;font-weight:900;" id="draw-prompt">${currentPrompt}</p>
    </div>
    <canvas id="draw-canvas" style="flex:1;border-radius:20px;background:white;cursor:crosshair;touch-action:none;min-height:180px;max-height:340px;"></canvas>
    <div style="display:flex;gap:8px;margin-top:10px;align-items:center;flex-wrap:wrap;padding-bottom:80px;">
      <button id="start-draw-btn" onclick="window._startDraw()" class="btn-primary">▶ Start!</button>
      <button onclick="window._clearDraw()" class="btn-secondary">🗑️</button>
      <button onclick="window._newPrompt()" class="btn-secondary">🔀 New</button>
      <div style="display:flex;gap:6px;align-items:center;margin-left:auto;">
        ${['#333','#ff6b9d','#4dd8ff','#4CAF50','#FF9800'].map(c=>`<div onclick="window._setPenColor('${c}')" style="width:24px;height:24px;border-radius:50%;background:${c};cursor:pointer;border:2px solid rgba(255,255,255,0.3);transition:transform 0.2s;" id="pen-${c.slice(1)}"></div>`).join('')}
      </div>
    </div>
    ${renderNavBar('home')}
  </div>`;

  const canvas = document.getElementById('draw-canvas');
  const ctx = canvas.getContext('2d');

  function resize() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    ctx.strokeStyle = penColor;
    ctx.lineWidth = penSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }
  setTimeout(resize, 50);

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const t = e.touches ? e.touches[0] : e;
    return { x: t.clientX - rect.left, y: t.clientY - rect.top };
  }

  canvas.addEventListener('mousedown', e => { if(!drawing) return; const p=getPos(e); lastX=p.x;lastY=p.y; canvas.isDrawing=true; });
  canvas.addEventListener('mousemove', e => {
    if(!canvas.isDrawing||!drawing) return;
    const p=getPos(e);
    ctx.beginPath(); ctx.moveTo(lastX,lastY); ctx.lineTo(p.x,p.y); ctx.stroke();
    lastX=p.x; lastY=p.y;
  });
  canvas.addEventListener('mouseup', ()=>canvas.isDrawing=false);
  canvas.addEventListener('mouseleave', ()=>canvas.isDrawing=false);
  canvas.addEventListener('touchstart', e=>{e.preventDefault();if(!drawing)return;const p=getPos(e);lastX=p.x;lastY=p.y;canvas.isDrawing=true;},{passive:false});
  canvas.addEventListener('touchmove', e=>{
    e.preventDefault();if(!canvas.isDrawing||!drawing)return;
    const p=getPos(e);ctx.beginPath();ctx.moveTo(lastX,lastY);ctx.lineTo(p.x,p.y);ctx.stroke();lastX=p.x;lastY=p.y;
  },{passive:false});
  canvas.addEventListener('touchend',()=>canvas.isDrawing=false);

  window._setPenColor = (c) => {
    penColor = c;
    ctx.strokeStyle = c;
  };

  window._startDraw = () => {
    drawing = true;
    timeLeft = 10;
    const btn = document.getElementById('start-draw-btn');
    if(btn){btn.textContent='Drawing!';btn.disabled=true;btn.style.opacity='0.5';}
    timer = setInterval(() => {
      timeLeft--;
      const t = document.getElementById('draw-timer');
      if(t) { t.textContent = timeLeft+'s'; t.style.color = timeLeft <= 3 ? '#ff3a7a' : '#FFD700'; }
      if(timeLeft<=0){
        clearInterval(timer);
        drawing=false;
        window.showToast('⏰ Time\'s up! Show your partner!');
        const btn2 = document.getElementById('start-draw-btn');
        if(btn2){btn2.textContent='▶ Again';btn2.disabled=false;btn2.style.opacity='1';}
      }
    },1000);
  };

  window._clearDraw = () => { ctx.clearRect(0,0,canvas.width,canvas.height); };
  window._newPrompt = () => {
    clearInterval(timer);
    drawing = false;
    currentPrompt = prompts[Math.floor(Math.random()*prompts.length)];
    const p = document.getElementById('draw-prompt');
    if(p) p.textContent = currentPrompt;
    const t = document.getElementById('draw-timer');
    if(t) { t.textContent = '10s'; t.style.color='#FFD700'; }
    const btn = document.getElementById('start-draw-btn');
    if(btn){btn.textContent='▶ Start!';btn.disabled=false;btn.style.opacity='1';}
    ctx.clearRect(0,0,canvas.width,canvas.height);
    timeLeft = 10;
  };
}

// ===== MEMORY MATCH =====
function playMemoryMatch(root) {
  const emojis = ['💕','🌸','🦋','🌟','💫','🎵','🌈','🍀','🌙','🔥','💎','🎨'];
  const cards = [...emojis, ...emojis].sort(() => Math.random() - 0.5).map((e, i) => ({ emoji: e, id: i, flipped: false, matched: false }));
  let flipped = [];
  let matches = 0;
  let moves = 0;
  let currentPlayer = 1;
  let scores = [0, 0];
  const myName = GameState.getMyName();
  const partnerName = GameState.getPartnerName();

  function renderBoard() {
    root.innerHTML = `
    <div style="height:100vh;overflow-y:auto;color:white;">
      <div class="scroll-content" style="padding:16px;">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
          <button onclick="window.navigate('minigames')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
          <div style="flex:1"><h1 style="font-size:18px;font-weight:900;">Memory Match 🃏</h1></div>
        </div>
        <div style="display:flex;gap:10px;margin-bottom:14px;">
          <div style="flex:1;background:${currentPlayer===1?'rgba(255,107,157,0.2)':'rgba(255,255,255,0.06)'};border-radius:12px;padding:8px;text-align:center;">
            <div style="font-size:16px;font-weight:900;color:#ff6b9d;">${scores[0]}</div>
            <div style="font-size:11px;">${myName}</div>
          </div>
          <div style="flex:1;background:${currentPlayer===2?'rgba(77,216,255,0.2)':'rgba(255,255,255,0.06)'};border-radius:12px;padding:8px;text-align:center;">
            <div style="font-size:16px;font-weight:900;color:#4dd8ff;">${scores[1]}</div>
            <div style="font-size:11px;">${partnerName}</div>
          </div>
        </div>
        <div style="text-align:center;font-size:12px;color:rgba(255,255,255,0.5);margin-bottom:10px;">
          ${currentPlayer===1?myName:partnerName}'s turn • Moves: ${moves} • Found: ${matches}/12
        </div>
        <div id="mem-grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">
          ${cards.map((c,i) => `
            <div id="card-${i}" onclick="window._memFlip(${i})"
              style="height:64px;border-radius:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:26px;background:${c.matched?'rgba(100,255,150,0.2)':c.flipped?'rgba(255,255,255,0.2)':'rgba(255,255,255,0.08)'};border:2px solid ${c.matched?'rgba(100,255,150,0.4)':c.flipped?'rgba(255,255,255,0.4)':'rgba(255,255,255,0.12)'};transition:all 0.25s;">
              ${c.flipped || c.matched ? c.emoji : ''}
            </div>
          `).join('')}
        </div>
        ${matches===12?`<div style="text-align:center;margin-top:16px;padding:16px;background:rgba(255,215,0,0.15);border-radius:16px;"><p style="font-size:20px;font-weight:900;color:#FFD700;">🎉 All matched!</p><button onclick="window.navigate('minigames',{game:'memory'})" class="btn-primary" style="margin-top:10px;">Play Again</button></div>`:''}
      </div>
      ${renderNavBar('home')}
    </div>`;
  }

  window._memFlip = (i) => {
    const card = cards[i];
    if (card.matched || card.flipped || flipped.length >= 2) return;
    card.flipped = true;
    flipped.push(i);
    if (flipped.length === 2) {
      moves++;
      const [a, b] = flipped;
      if (cards[a].emoji === cards[b].emoji) {
        setTimeout(() => {
          cards[a].matched = cards[b].matched = true;
          cards[a].flipped = cards[b].flipped = false;
          flipped = [];
          matches++;
          scores[currentPlayer-1]++;
          renderBoard();
          if (matches === 12) window.showToast('🎉 All matched! Amazing!');
        }, 400);
      } else {
        setTimeout(() => {
          cards[a].flipped = cards[b].flipped = false;
          flipped = [];
          currentPlayer = currentPlayer === 1 ? 2 : 1;
          renderBoard();
        }, 700);
      }
    }
    renderBoard();
  };

  renderBoard();
}

// ===== RHYTHM TAP =====
function playRhythm(root) {
  let score = 0;
  let combo = 0;
  let gameRunning = false;
  const notes = ['♪','♫','🎵','🎶'];
  const colors = ['#ff6b9d','#4dd8ff','#FFD700','#4CAF50'];

  root.innerHTML = `
  <div style="height:100vh;display:flex;flex-direction:column;color:white;padding:20px;overflow:hidden;">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;">
      <button onclick="window.navigate('minigames')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
      <h1 style="font-size:20px;font-weight:900;">Rhythm Tap 🎵</h1>
      <div style="margin-left:auto;text-align:right;">
        <div id="score-display" style="font-size:20px;font-weight:900;color:#FFD700">0</div>
        <div style="font-size:10px;color:rgba(255,255,255,0.5)">x<span id="combo-display">0</span> combo</div>
      </div>
    </div>
    <div id="rhythm-area" style="flex:1;position:relative;border-radius:20px;background:rgba(0,0,0,0.4);overflow:hidden;"></div>
    <div style="padding:16px 0 80px;text-align:center;">
      <button id="rhythm-start-btn" onclick="window._rhythmStart()" class="btn-primary" style="font-size:16px;padding:16px 40px;">🎵 Start Rhythm!</button>
    </div>
    ${renderNavBar('home')}
  </div>`;

  window._rhythmStart = () => {
    const btn = document.getElementById('rhythm-start-btn');
    if(btn) { btn.textContent = 'Tap the notes!'; btn.disabled = true; }
    gameRunning = true;
    spawnNote();
  };

  function spawnNote() {
    if(!gameRunning) return;
    const area = document.getElementById('rhythm-area');
    if(!area) return;
    const ci = Math.floor(Math.random()*4);
    const div = document.createElement('div');
    const x = 5 + Math.random() * 75;
    div.style.cssText = `position:absolute;left:${x}%;top:-60px;width:52px;height:52px;border-radius:50%;background:${colors[ci]};display:flex;align-items:center;justify-content:center;font-size:22px;cursor:pointer;user-select:none;box-shadow:0 0 20px ${colors[ci]}80;font-weight:900;transform:translateX(-50%);z-index:2;`;
    div.textContent = notes[ci];
    div.onclick = () => {
      div.remove();
      score += 10 * Math.max(1, combo);
      combo++;
      const sd = document.getElementById('score-display');
      const cd = document.getElementById('combo-display');
      if(sd) sd.textContent = score;
      if(cd) cd.textContent = combo;
      // Burst effect
      const burst = document.createElement('div');
      burst.style.cssText = `position:absolute;left:${x}%;top:${parseInt(div.style.top)}px;transform:translateX(-50%);font-size:18px;pointer-events:none;animation:float-up 0.8s ease-out forwards;`;
      burst.textContent = combo > 5 ? '🔥 +' + (10*combo) : '+' + (10*combo);
      area.appendChild(burst);
      setTimeout(() => burst.remove(), 800);
    };
    area.appendChild(div);
    let top = -60;
    const speed = Math.min(4 + score/200, 8);
    const fall = setInterval(() => {
      if(!document.body.contains(div)) { clearInterval(fall); return; }
      top += speed;
      div.style.top = top + 'px';
      if(top > area.offsetHeight) {
        div.remove(); clearInterval(fall);
        combo = 0;
        const cd = document.getElementById('combo-display');
        if(cd) cd.textContent = 0;
      }
    }, 16);
    const bpm = Math.max(400, 800 - score * 2);
    setTimeout(spawnNote, bpm);
  }
}

// ===== MINI RACING =====
function playMiniRacing(root) {
  let score = 0;
  let speed = 3;
  let playerX = 140;
  let obstacles = [];
  let gameRunning = false;
  let animId = null;
  let frameCount = 0;
  const ROAD_W = 280;

  root.innerHTML = `
  <div style="height:100vh;display:flex;flex-direction:column;color:white;padding:16px 20px;overflow:hidden;">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;flex-shrink:0;">
      <button onclick="window.navigate('minigames')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
      <h1 style="font-size:18px;font-weight:900;">Mini Racing 🏎️</h1>
      <div style="margin-left:auto;font-size:18px;font-weight:900;color:#FFD700;" id="race-score">0</div>
    </div>
    <div style="display:flex;justify-content:center;flex:1;position:relative;overflow:hidden;">
      <canvas id="race-canvas" style="border-radius:16px;max-width:${ROAD_W}px;width:${ROAD_W}px;"></canvas>
    </div>
    <div style="display:flex;gap:10px;padding-top:10px;padding-bottom:80px;flex-shrink:0;">
      <button id="race-left" style="flex:1;padding:16px;background:rgba(255,255,255,0.1);border:2px solid rgba(255,255,255,0.2);color:white;border-radius:16px;font-size:24px;cursor:pointer;font-family:'Nunito',sans-serif;user-select:none;">◀</button>
      <button id="race-start" onclick="window._raceToggle()" class="btn-primary" style="flex:1;font-size:14px;">▶ Start</button>
      <button id="race-right" style="flex:1;padding:16px;background:rgba(255,255,255,0.1);border:2px solid rgba(255,255,255,0.2);color:white;border-radius:16px;font-size:24px;cursor:pointer;font-family:'Nunito',sans-serif;user-select:none;">▶</button>
    </div>
    ${renderNavBar('home')}
  </div>`;

  const canvas = document.getElementById('race-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = ROAD_W;

  function setCanvasHeight() {
    const container = canvas.parentElement;
    canvas.height = container ? Math.min(container.offsetHeight, 500) : 400;
  }
  setTimeout(setCanvasHeight, 50);

  let roadOffset = 0;
  const carEmojis = ['🚗','🚙','🚕','🏎️','🚐'];

  function spawnObstacle() {
    const lanes = [40, 95, 150, 205];
    const lane = lanes[Math.floor(Math.random() * lanes.length)];
    const emoji = carEmojis[Math.floor(Math.random() * (carEmojis.length - 1))]; // not the race car
    obstacles.push({ x: lane, y: -60, emoji, width: 36, height: 50 });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Road
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(20, 0, ROAD_W - 40, canvas.height);

    // Lane markers
    roadOffset = (roadOffset + speed) % 60;
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.setLineDash([30, 30]);
    ctx.lineWidth = 3;
    [95, 145, 195].forEach(lx => {
      ctx.beginPath();
      ctx.moveTo(lx, -60 + roadOffset);
      ctx.lineTo(lx, canvas.height + 60);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Player car
    ctx.font = '36px serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏎️', playerX, canvas.height - 80);

    // Obstacles
    obstacles.forEach(obs => {
      ctx.font = '32px serif';
      ctx.fillText(obs.emoji, obs.x, obs.y);
    });

    // Score overlay
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(10, 10, 80, 30);
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 14px Nunito, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Score: ${score}`, 16, 30);
    ctx.textAlign = 'center';
  }

  function loop() {
    if (!gameRunning) return;
    frameCount++;
    score = Math.floor(frameCount / 10);
    speed = 3 + score / 100;

    // Spawn
    if (frameCount % Math.max(40, 80 - score / 5) === 0) spawnObstacle();

    // Move obstacles
    obstacles = obstacles.map(o => ({ ...o, y: o.y + speed })).filter(o => o.y < canvas.height + 80);

    // Collision check
    const px = playerX, py = canvas.height - 80;
    for (const obs of obstacles) {
      if (Math.abs(obs.x - px) < 30 && Math.abs(obs.y - py) < 40) {
        gameRunning = false;
        cancelAnimationFrame(animId);
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ff3a7a';
        ctx.font = 'bold 24px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CRASH! 💥', canvas.width/2, canvas.height/2 - 20);
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 18px Nunito, sans-serif';
        ctx.fillText(`Score: ${score}`, canvas.width/2, canvas.height/2 + 16);
        const btn = document.getElementById('race-start');
        if (btn) btn.textContent = '🔄 Retry';
        const sd = document.getElementById('race-score');
        if (sd) sd.textContent = score;
        return;
      }
    }

    draw();
    const sd = document.getElementById('race-score');
    if (sd) sd.textContent = score;
    animId = requestAnimationFrame(loop);
  }

  window._raceToggle = () => {
    if (gameRunning) { gameRunning = false; cancelAnimationFrame(animId); return; }
    gameRunning = true;
    frameCount = 0;
    score = 0;
    obstacles = [];
    playerX = 140;
    speed = 3;
    const btn = document.getElementById('race-start');
    if (btn) btn.textContent = '⏹ Stop';
    loop();
  };

  // Controls
  const leftBtn = document.getElementById('race-left');
  const rightBtn = document.getElementById('race-right');

  function moveLeft() { playerX = Math.max(45, playerX - 55); }
  function moveRight() { playerX = Math.min(235, playerX + 55); }

  leftBtn?.addEventListener('click', moveLeft);
  rightBtn?.addEventListener('click', moveRight);
  // Hold support
  let holdL, holdR;
  leftBtn?.addEventListener('touchstart', e => { e.preventDefault(); moveLeft(); holdL = setInterval(moveLeft, 150); }, { passive: false });
  leftBtn?.addEventListener('touchend', () => clearInterval(holdL));
  rightBtn?.addEventListener('touchstart', e => { e.preventDefault(); moveRight(); holdR = setInterval(moveRight, 150); }, { passive: false });
  rightBtn?.addEventListener('touchend', () => clearInterval(holdR));

  // Keyboard
  window.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') moveLeft();
    if (e.key === 'ArrowRight') moveRight();
  });

  setCanvasHeight();
  draw();
}

// ===== COUPLE TRIVIA =====
function playCoupleTrivia(root) {
  const questions = [
    { q: "What's your partner's favorite way to relax?", opts: ['Read a book 📚', 'Watch shows 📺', 'Take a walk 🚶', 'Take a nap 😴'] },
    { q: "What would your partner pick as a snack?", opts: ['Sweet treats 🍰', 'Salty chips 🍟', 'Fruit bowl 🍓', 'Nothing, not hungry 😅'] },
    { q: "Your partner's dream vacation is...", opts: ['Beach paradise 🏖️', 'Mountain adventure 🏔️', 'City exploration 🏙️', 'Cozy cabin 🏡'] },
    { q: "If your partner had a superpower it would be...", opts: ['Invisibility 👻', 'Flying ✈️', 'Time travel ⏰', 'Mind reading 🧠'] },
    { q: "Your partner's love language is...", opts: ['Words of affirmation 💬', 'Physical touch 🫂', 'Quality time ⏳', 'Acts of service 💪'] },
    { q: "When stressed, your partner usually...", opts: ['Goes quiet 🤫', 'Talks it out 💬', 'Cleans/organises 🧹', 'Distracts themselves 📱'] },
    { q: "Your partner's favourite season is...", opts: ['Spring 🌸', 'Summer ☀️', 'Autumn 🍂', 'Winter ❄️'] },
    { q: "Your partner would describe themselves as...", opts: ['An introvert 🌙', 'An extrovert ✨', 'An ambivert 🌗', 'Somewhere in between'] },
  ];
  let qi = 0;
  const myAnswers = [];

  function render() {
    if (qi >= questions.length) {
      root.innerHTML = `
      <div style="height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;color:white;padding:24px;text-align:center;">
        <div style="font-size:64px;margin-bottom:16px;">💕</div>
        <h2 style="font-size:26px;font-weight:900;margin-bottom:8px;">Quiz Complete!</h2>
        <p style="font-size:16px;color:rgba(255,255,255,0.7);margin-bottom:20px;">Share your answers with your partner!</p>
        <div style="background:rgba(255,255,255,0.08);border-radius:20px;padding:16px;width:100%;max-width:340px;margin-bottom:20px;text-align:left;">
          ${myAnswers.map((a,i) => `
            <div style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.08);">
              <div style="font-size:11px;color:rgba(255,255,255,0.4);margin-bottom:2px;">${questions[i].q}</div>
              <div style="font-size:13px;font-weight:700;">${a}</div>
            </div>
          `).join('')}
        </div>
        <button onclick="window.navigate('minigames')" class="btn-primary">← Back to Games</button>
      </div>`;
      return;
    }
    const q = questions[qi];
    root.innerHTML = `
    <div style="height:100vh;overflow-y:auto;color:white;">
      <div style="padding:20px;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:20px;">
          <button onclick="window.navigate('minigames')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
          <h1 style="font-size:18px;font-weight:900;">Couple Trivia 💕</h1>
          <div style="margin-left:auto;font-size:13px;color:rgba(255,255,255,0.5);">${qi+1}/${questions.length}</div>
        </div>
        <div style="background:rgba(255,255,255,0.08);border-radius:20px;padding:20px;margin-bottom:20px;min-height:80px;display:flex;align-items:center;justify-content:center;">
          <p style="font-size:16px;font-weight:700;text-align:center;">${q.q}</p>
        </div>
        <div style="display:flex;flex-direction:column;gap:12px;padding-bottom:100px;">
          ${q.opts.map((opt,i) => `
            <button onclick="window._triviaAnswer(${i})" style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);color:white;border-radius:16px;padding:16px;font-family:'Nunito',sans-serif;font-size:15px;font-weight:600;cursor:pointer;text-align:left;transition:all 0.2s;" onmouseover="this.style.background='rgba(255,107,157,0.2)'" onmouseout="this.style.background='rgba(255,255,255,0.08)'">${opt}</button>
          `).join('')}
        </div>
      </div>
      ${renderNavBar('home')}
    </div>`;
  }

  window._triviaAnswer = (i) => {
    myAnswers.push(questions[qi].opts[i]);
    window.showToast(`📝 "${questions[qi].opts[i]}"`);
    qi++;
    render();
  };

  render();
}
