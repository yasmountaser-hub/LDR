import { GameState, CHARS } from '../state.js';
import { renderNavBar } from './nav.js';

export function renderNightMode(root, params = {}) {
  const myChar = GameState.getMyCharacter();
  const partnerChar = GameState.getPartnerCharacter();
  const myName = GameState.getMyName();
  const partnerName = GameState.getPartnerName();

  root.innerHTML = `
  <div style="height:100vh;overflow:hidden;color:white;position:relative;">
    <!-- Night background -->
    <img src="${CHARS.nightBg}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0.6;" />
    <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,5,30,0.7) 0%,rgba(20,10,50,0.8) 100%);" id="night-overlay"></div>

    <!-- Stars canvas -->
    <canvas id="stars-canvas" style="position:absolute;inset:0;pointer-events:none;"></canvas>

    <!-- Fireflies -->
    ${Array.from({length:12},(_,i)=>`<div class="firefly" style="left:${5+i*8}%;top:${30+Math.sin(i*1.2)*25}%;animation-delay:${i*0.4}s;animation-duration:${3+i*0.3}s;"></div>`).join('')}

    <!-- Cloud drifts -->
    <div class="cloud" style="top:10%;animation-duration:30s;animation-delay:0s;">☁️</div>
    <div class="cloud" style="top:20%;animation-duration:45s;animation-delay:-15s;">☁️</div>

    <!-- Content -->
    <div style="position:relative;z-index:10;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;">

      <button onclick="window.navigate('home')" style="position:absolute;top:20px;left:20px;background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>

      <h1 style="font-size:26px;font-weight:900;margin-bottom:6px;">🌙 Night Mode</h1>
      <p style="color:rgba(255,255,255,0.5);font-size:13px;margin-bottom:36px;">Fall asleep together under the same sky</p>

      <!-- Avatars lying down -->
      <div style="display:flex;align-items:flex-end;gap:20px;margin-bottom:36px;">
        <div style="text-align:center;">
          <img src="${CHARS[myChar]}" id="avatar-me" style="width:90px;height:90px;object-fit:contain;filter:drop-shadow(0 0 15px rgba(150,100,255,0.5));transition:all 0.5s;" />
          <div style="font-size:12px;color:rgba(255,255,255,0.6);margin-top:4px;">${myName}</div>
        </div>
        <div style="font-size:32px;margin-bottom:20px;animation:warm-glow 2s ease-in-out infinite;">🌙</div>
        <div style="text-align:center;">
          <img src="${CHARS[partnerChar]}" id="avatar-partner" style="width:90px;height:90px;object-fit:contain;filter:drop-shadow(0 0 15px rgba(100,150,255,0.5));transition:all 0.5s;" />
          <div style="font-size:12px;color:rgba(255,255,255,0.6);margin-top:4px;">${partnerName}</div>
        </div>
      </div>

      <!-- Breathing sync -->
      <div style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);border-radius:20px;padding:20px;margin-bottom:24px;max-width:300px;width:100%;">
        <p id="breath-label" style="font-size:16px;font-weight:700;margin-bottom:12px;">🌬️ Breathe Together</p>
        <div id="breath-orb" style="width:80px;height:80px;border-radius:50%;background:radial-gradient(circle,rgba(150,100,255,0.4),rgba(100,50,200,0.1));margin:0 auto;border:2px solid rgba(150,100,255,0.4);transition:all 2s ease-in-out;cursor:pointer;" onclick="window._syncBreathe()"></div>
        <p id="breath-text" style="font-size:13px;color:rgba(255,255,255,0.5);margin-top:10px;">Tap to sync your breathing</p>
      </div>

      <!-- Stars counter -->
      <div style="margin-bottom:24px;">
        <p style="font-size:13px;color:rgba(255,255,255,0.6);" id="stars-text">Stars appear as you breathe together ✨</p>
        <p style="font-size:22px;font-weight:900;" id="stars-count">0 stars</p>
      </div>

      <!-- Soft music button -->
      <div style="display:flex;gap:12px;">
        <button onclick="window._playLullaby()" class="btn-secondary" style="font-size:13px;">🎵 Soft Music</button>
        <button onclick="window.navigate('home')" class="btn-secondary" style="font-size:13px;">Wake Up 🌅</button>
      </div>
    </div>
  </div>`;

  initNightCanvas();
  startBreathing();

  let starCount = 0;
  let breathing = false;
  let breathPhase = 'in';

  window._syncBreathe = () => {
    breathing = true;
    starCount++;
    const sc = document.getElementById('stars-count');
    if (sc) sc.textContent = `${starCount} star${starCount!==1?'s':''} ✨`;
    const orb = document.getElementById('breath-orb');
    const lbl = document.getElementById('breath-label');
    if (orb) {
      if (breathPhase === 'in') {
        orb.style.transform = 'scale(1.6)';
        orb.style.background = 'radial-gradient(circle,rgba(200,150,255,0.6),rgba(150,100,255,0.2))';
        lbl.textContent = '🌬️ Breathe in...';
        breathPhase = 'out';
      } else {
        orb.style.transform = 'scale(1)';
        orb.style.background = 'radial-gradient(circle,rgba(150,100,255,0.4),rgba(100,50,200,0.1))';
        lbl.textContent = '😮‍💨 Breathe out...';
        breathPhase = 'in';
      }
    }
    // Add star to canvas
    addStar();
  };

  window._playLullaby = () => {
    window.showToast('🎵 Soft music playing...');
  };

  function addStar() {
    const canvas = document.getElementById('stars-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height * 0.7;
    ctx.save();
    ctx.fillStyle = `rgba(255,255,${150+Math.random()*100},${0.5+Math.random()*0.5})`;
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#fff';
    ctx.beginPath();
    ctx.arc(x, y, 2 + Math.random() * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function initNightCanvas() {
  const canvas = document.getElementById('stars-canvas');
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  // Draw base stars
  for (let i = 0; i < 80; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height * 0.6;
    const r = Math.random() * 1.5 + 0.5;
    ctx.save();
    ctx.globalAlpha = 0.2 + Math.random() * 0.4;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function startBreathing() {
  // Auto-pulse the orb — clears itself when orb leaves DOM
  let scale = 1;
  let growing = true;
  const id = setInterval(() => {
    const orb = document.getElementById('breath-orb');
    if (!orb) { clearInterval(id); return; }
    if (growing) { scale = Math.min(1.3, scale + 0.02); if (scale >= 1.3) growing = false; }
    else { scale = Math.max(1, scale - 0.02); if (scale <= 1) growing = true; }
    orb.style.transform = `scale(${scale})`;
  }, 50);
}
