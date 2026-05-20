import { GameState, CHARS, MOODS } from '../state.js';

export function renderLanding(root, params = {}) {
  const inviteCode = params.invite;

  root.innerHTML = `
  <div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;overflow-y:auto;padding-bottom:40px;">
    <!-- Logo / Header -->
    <div style="text-align:center;margin-bottom:32px;">
      <div style="font-size:52px;margin-bottom:8px;">🌸</div>
      <h1 style="color:white;font-size:36px;font-weight:900;letter-spacing:-1px;">Us World</h1>
      <p style="color:rgba(255,255,255,0.6);font-size:15px;margin-top:4px;">Your shared magical universe</p>
    </div>

    <!-- Characters showcase -->
    <div style="display:flex;align-items:flex-end;gap:24px;margin-bottom:32px;justify-content:center;">
      <div style="text-align:center;">
        <img src="${CHARS.femme}" style="width:110px;height:110px;object-fit:contain;filter:drop-shadow(0 0 20px rgba(255,107,157,0.6));" />
        <div style="color:rgba(255,255,255,0.7);font-size:13px;font-weight:700;margin-top:4px;">✨ Femme</div>
      </div>
      <div style="font-size:36px;margin-bottom:20px;">💕</div>
      <div style="text-align:center;">
        <img src="${CHARS.tomboy}" style="width:110px;height:110px;object-fit:contain;filter:drop-shadow(0 0 20px rgba(77,216,255,0.6));" />
        <div style="color:rgba(255,255,255,0.7);font-size:13px;font-weight:700;margin-top:4px;">💙 Tomboy</div>
      </div>
    </div>

    ${inviteCode ? `
    <!-- Join Partner View -->
    <div style="background:rgba(255,107,157,0.15);border:1px solid rgba(255,107,157,0.4);border-radius:20px;padding:20px;width:100%;max-width:360px;text-align:center;margin-bottom:24px;">
      <div style="font-size:24px;margin-bottom:8px;">💌</div>
      <p style="color:white;font-weight:700;font-size:16px;">You've been invited!</p>
      <p style="color:rgba(255,255,255,0.6);font-size:13px;margin-top:4px;">Couple code: <strong style="color:#ff6b9d">${inviteCode}</strong></p>
    </div>
    ` : ''}

    <!-- Setup Form -->
    <div id="setup-form" style="width:100%;max-width:360px;">
      ${inviteCode ? renderJoinForm() : renderCreateForm()}
    </div>
  </div>`;

  setupFormEvents(root, inviteCode);
}

function renderCreateForm() {
  return `
  <div style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);border-radius:24px;padding:28px;">
    <h2 style="color:white;font-size:20px;font-weight:800;margin-bottom:20px;text-align:center;">Create Your World</h2>

    <div style="margin-bottom:16px;">
      <label style="color:rgba(255,255,255,0.7);font-size:13px;font-weight:700;display:block;margin-bottom:6px;">Your Name</label>
      <input id="inp-name" class="game-input" placeholder="Enter your name..." />
    </div>

    <div style="margin-bottom:16px;">
      <label style="color:rgba(255,255,255,0.7);font-size:13px;font-weight:700;display:block;margin-bottom:6px;">Partner's Name</label>
      <input id="inp-partner" class="game-input" placeholder="Your partner's name..." />
    </div>

    <div style="margin-bottom:20px;">
      <label style="color:rgba(255,255,255,0.7);font-size:13px;font-weight:700;display:block;margin-bottom:10px;">Choose Your Character</label>
      <div style="display:flex;gap:12px;">
        <div id="pick-femme" onclick="window._pickChar('femme')" style="flex:1;background:rgba(255,107,157,0.2);border:2px solid #ff6b9d;border-radius:16px;padding:12px;text-align:center;cursor:pointer;transition:all 0.2s;">
          <img src="${CHARS.femme}" style="width:60px;height:60px;object-fit:contain;" />
          <div style="color:white;font-size:12px;font-weight:700;margin-top:4px;">Femme ✨</div>
        </div>
        <div id="pick-tomboy" onclick="window._pickChar('tomboy')" style="flex:1;background:rgba(255,255,255,0.08);border:2px solid rgba(255,255,255,0.2);border-radius:16px;padding:12px;text-align:center;cursor:pointer;transition:all 0.2s;">
          <img src="${CHARS.tomboy}" style="width:60px;height:60px;object-fit:contain;" />
          <div style="color:white;font-size:12px;font-weight:700;margin-top:4px;">Tomboy 💙</div>
        </div>
      </div>
    </div>

    <button id="btn-create" class="btn-primary" style="width:100%;">🌸 Create Our World</button>

    <div style="text-align:center;margin-top:16px;">
      <button id="btn-show-join" class="btn-secondary" style="font-size:13px;padding:10px 20px;">Have an invite code? Join instead</button>
    </div>
  </div>`;
}

function renderJoinForm() {
  return `
  <div style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);border-radius:24px;padding:28px;">
    <h2 style="color:white;font-size:20px;font-weight:800;margin-bottom:20px;text-align:center;">Join The World 💕</h2>

    <div style="margin-bottom:16px;">
      <label style="color:rgba(255,255,255,0.7);font-size:13px;font-weight:700;display:block;margin-bottom:6px;">Your Name</label>
      <input id="inp-name" class="game-input" placeholder="Enter your name..." />
    </div>

    <div style="margin-bottom:20px;">
      <label style="color:rgba(255,255,255,0.7);font-size:13px;font-weight:700;display:block;margin-bottom:10px;">Choose Your Character</label>
      <div style="display:flex;gap:12px;">
        <div id="pick-femme" onclick="window._pickChar('femme')" style="flex:1;background:rgba(255,255,255,0.08);border:2px solid rgba(255,255,255,0.2);border-radius:16px;padding:12px;text-align:center;cursor:pointer;transition:all 0.2s;">
          <img src="${CHARS.femme}" style="width:60px;height:60px;object-fit:contain;" />
          <div style="color:white;font-size:12px;font-weight:700;margin-top:4px;">Femme ✨</div>
        </div>
        <div id="pick-tomboy" onclick="window._pickChar('tomboy')" style="flex:1;background:rgba(77,216,255,0.2);border:2px solid #4dd8ff;border-radius:16px;padding:12px;text-align:center;cursor:pointer;transition:all 0.2s;">
          <img src="${CHARS.tomboy}" style="width:60px;height:60px;object-fit:contain;" />
          <div style="color:white;font-size:12px;font-weight:700;margin-top:4px;">Tomboy 💙</div>
        </div>
      </div>
    </div>

    <button id="btn-join" class="btn-primary" style="width:100%;background:linear-gradient(135deg,#4dd8ff,#7b68ee);">💕 Join Our World</button>
  </div>`;
}

function setupFormEvents(root, inviteCode) {
  let selectedChar = inviteCode ? 'tomboy' : 'femme';

  window._pickChar = (char) => {
    selectedChar = char;
    const f = document.getElementById('pick-femme');
    const t = document.getElementById('pick-tomboy');
    if (!f || !t) return;
    if (char === 'femme') {
      f.style.background = 'rgba(255,107,157,0.2)'; f.style.borderColor = '#ff6b9d';
      t.style.background = 'rgba(255,255,255,0.08)'; t.style.borderColor = 'rgba(255,255,255,0.2)';
    } else {
      t.style.background = 'rgba(77,216,255,0.2)'; t.style.borderColor = '#4dd8ff';
      f.style.background = 'rgba(255,255,255,0.08)'; f.style.borderColor = 'rgba(255,255,255,0.2)';
    }
  };

  const createBtn = document.getElementById('btn-create');
  if (createBtn) {
    createBtn.onclick = () => {
      const name = document.getElementById('inp-name')?.value.trim();
      const partner = document.getElementById('inp-partner')?.value.trim();
      if (!name) { window.showToast('Please enter your name 💕'); return; }
      if (!partner) { window.showToast('Please enter your partner\'s name'); return; }
      const partnerChar = selectedChar === 'femme' ? 'tomboy' : 'femme';
      const code = GameState.generateCoupleCode();
      GameState.setupCouple({
        myName: name,
        partnerName: partner,
        myCharacter: selectedChar,
        partnerCharacter: partnerChar,
        coupleCode: code
      });
      showInviteModal(code, name);
    };
  }

  const joinBtn = document.getElementById('btn-join');
  if (joinBtn) {
    joinBtn.onclick = () => {
      const name = document.getElementById('inp-name')?.value.trim();
      if (!name) { window.showToast('Please enter your name 💕'); return; }
      const partnerChar = selectedChar === 'femme' ? 'tomboy' : 'femme';
      GameState.setupCouple({
        myName: name,
        partnerName: 'Partner',
        myCharacter: selectedChar,
        partnerCharacter: partnerChar,
        coupleCode: inviteCode
      });
      window.showToast('💕 Welcome to your shared world!');
      setTimeout(() => window.navigate('home'), 800);
    };
  }

  const showJoinBtn = document.getElementById('btn-show-join');
  if (showJoinBtn) {
    showJoinBtn.onclick = () => {
      window.showModal('Join with Code', `
        <input id="modal-code" class="game-input" placeholder="Enter couple code..." style="text-align:center;font-size:18px;letter-spacing:4px;" />
      `, [
        { text: '💕 Join', primary: true, action: () => {
          const code = document.getElementById('modal-code')?.value.trim().toUpperCase();
          if (!code) { window.showToast('Enter the invite code!'); return; }
          window.location.href = `?invite=${code}`;
        }},
        { text: 'Cancel', action: () => {} }
      ]);
    };
  }
}

function showInviteModal(code, name) {
  const inviteUrl = `${window.location.origin}${window.location.pathname}?invite=${code}`;
  window.showModal('🎉 Your World is Ready!', `
    <div style="text-align:center;">
      <p style="color:rgba(255,255,255,0.7);margin-bottom:16px;">Share this link with your partner to invite them to your world:</p>
      <div class="invite-box" id="invite-link-box" onclick="window._copyInvite()">${inviteUrl}</div>
      <p style="color:rgba(255,255,255,0.5);font-size:12px;margin-top:8px;">Tap to copy 📋</p>
      <div style="margin-top:16px;padding:12px;background:rgba(255,255,255,0.08);border-radius:12px;">
        <p style="color:rgba(255,255,255,0.6);font-size:12px;">Couple Code</p>
        <p style="color:#ff6b9d;font-size:28px;font-weight:900;letter-spacing:6px;">${code}</p>
      </div>
    </div>
  `, [
    { text: '📋 Copy Link', primary: true, action: () => { navigator.clipboard?.writeText(inviteUrl); window.showToast('Link copied! 💕'); setTimeout(() => window.navigate('home'), 800); } },
    { text: 'Enter World', action: () => window.navigate('home') }
  ]);

  window._copyInvite = () => { navigator.clipboard?.writeText(inviteUrl); window.showToast('Link copied! 💕'); };
}
