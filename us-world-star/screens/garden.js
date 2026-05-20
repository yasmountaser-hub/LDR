import { GameState, CHARS, MOODS } from '../state.js';
import { renderNavBar } from './nav.js';

const PLANTS = [
  { type: 'lavender', emoji: '💜', label: 'Lavender', mood: 'calm' },
  { type: 'sunflower', emoji: '🌻', label: 'Sunflower', mood: 'excited' },
  { type: 'rose', emoji: '🌹', label: 'Rose', mood: 'in_love' },
  { type: 'daisy', emoji: '🌼', label: 'Daisy', mood: 'happy' },
  { type: 'mushroom', emoji: '🍄', label: 'Mushroom', mood: 'tired' },
  { type: 'bamboo', emoji: '🎋', label: 'Bamboo', mood: 'calm' },
  { type: 'cherry', emoji: '🌸', label: 'Cherry Blossom', mood: 'in_love' },
  { type: 'cactus', emoji: '🌵', label: 'Resilience Cactus', mood: 'anxious' },
];

export function renderGarden(root, params = {}) {
  const garden = GameState.getGarden();
  const myMood = GameState.getMyMood();
  const partnerMood = GameState.getPartnerMood();
  const moodWeather = getMoodWeather(myMood, partnerMood);
  const myChar = GameState.getMyCharacter();
  const partnerChar = GameState.getPartnerCharacter();

  root.innerHTML = `
  <div style="height:100vh;overflow-y:auto;color:white;">
    <div class="scroll-content" style="padding:20px;">

      <!-- Header -->
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
        <button onclick="window.navigate('home')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
        <div>
          <h1 style="font-size:22px;font-weight:900;">Our Garden 🌱</h1>
          <p style="color:rgba(255,255,255,0.6);font-size:12px;">${moodWeather.desc}</p>
        </div>
      </div>

      <!-- Garden scene -->
      <div style="border-radius:24px;overflow:hidden;position:relative;height:220px;margin-bottom:20px;">
        <img src="${CHARS.gardenBg}" style="width:100%;height:100%;object-fit:cover;" />
        <!-- Weather overlay -->
        <div id="weather-overlay" style="position:absolute;inset:0;background:${moodWeather.overlay};transition:background 1s;"></div>
        <!-- Plants in garden -->
        <div id="garden-plants" style="position:absolute;bottom:20px;left:20px;right:20px;display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;">
          ${garden.plants.slice(0, 8).map((p, i) => `
            <div class="plant" style="text-align:center;animation-delay:${i*0.1}s;">
              <div style="font-size:${28 + Math.min(p.size || 1, 3) * 8}px">${p.emoji}</div>
              <div style="font-size:9px;color:rgba(255,255,255,0.8);background:rgba(0,0,0,0.5);border-radius:10px;padding:1px 5px;">${p.label}</div>
            </div>
          `).join('')}
          ${garden.plants.length === 0 ? '<div style="color:rgba(255,255,255,0.7);font-size:13px;text-shadow:1px 1px 3px black;">Plant your first seed! 🌱</div>' : ''}
        </div>
        <!-- Avatars -->
        <div style="position:absolute;bottom:10px;right:16px;display:flex;gap:-8px;">
          <img src="${CHARS[myChar]}" style="width:50px;height:50px;object-fit:contain;filter:drop-shadow(0 2px 6px rgba(0,0,0,0.6));" />
          <img src="${CHARS[partnerChar]}" style="width:50px;height:50px;object-fit:contain;filter:drop-shadow(0 2px 6px rgba(0,0,0,0.6));margin-left:-10px;" />
        </div>
        <!-- Weather badge -->
        <div style="position:absolute;top:12px;right:12px;background:rgba(0,0,0,0.6);border-radius:20px;padding:6px 12px;font-size:13px;">${moodWeather.icon} ${moodWeather.label}</div>
      </div>

      <!-- Plant Seeds -->
      <div style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);border-radius:20px;padding:16px;margin-bottom:16px;">
        <h3 style="font-size:15px;font-weight:700;margin-bottom:12px;">🌰 Plant a Seed</h3>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;">
          ${PLANTS.map(p => `
            <div onclick="window._plantSeed('${p.type}','${p.emoji}','${p.label}')"
              style="text-align:center;padding:12px 6px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:14px;cursor:pointer;transition:all 0.2s;"
              onmouseover="this.style.background='rgba(255,255,255,0.15)'"
              onmouseout="this.style.background='rgba(255,255,255,0.06)'">
              <div style="font-size:24px">${p.emoji}</div>
              <div style="font-size:10px;color:rgba(255,255,255,0.7);margin-top:3px;">${p.label}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Plants Collection -->
      <div style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);border-radius:20px;padding:16px;margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="font-size:15px;font-weight:700;">🌿 Our Plants (${garden.plants.length})</h3>
          ${garden.plants.length > 0 ? `<button onclick="window._waterAll()" style="background:rgba(100,200,255,0.2);border:1px solid rgba(100,200,255,0.4);color:#4dd8ff;border-radius:20px;padding:6px 14px;cursor:pointer;font-size:12px;font-weight:700;">💧 Water All</button>` : ''}
        </div>
        ${garden.plants.length === 0 ?
          '<p style="color:rgba(255,255,255,0.4);font-size:13px;text-align:center;padding:16px 0;">No plants yet! Plant your first seed above 🌱</p>' :
          `<div style="display:flex;flex-direction:column;gap:10px;">${garden.plants.map((p, i) => `
            <div id="plant-item-${i}" style="display:flex;align-items:center;gap:12px;padding:10px;background:rgba(255,255,255,0.05);border-radius:14px;">
              <div style="font-size:28px">${p.emoji}</div>
              <div style="flex:1">
                <div style="font-weight:700;font-size:14px;">${p.label}</div>
                <div style="font-size:11px;color:rgba(255,255,255,0.5);">Planted by ${p.plantedBy} • Size ${p.size || 1}/4</div>
                <div style="margin-top:4px;background:rgba(255,255,255,0.1);border-radius:10px;height:4px;">
                  <div style="width:${(p.size || 1) * 25}%;background:linear-gradient(90deg,#4CAF50,#8BC34A);border-radius:10px;height:4px;transition:width 0.5s;"></div>
                </div>
              </div>
              <button onclick="window._waterPlant(${i})" style="background:rgba(100,200,255,0.2);border:1px solid rgba(100,200,255,0.3);color:#4dd8ff;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:16px;">💧</button>
            </div>
          `).join('')}</div>`
        }
      </div>

      <!-- Leave a Note -->
      <div style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);border-radius:20px;padding:16px;margin-bottom:16px;">
        <h3 style="font-size:15px;font-weight:700;margin-bottom:12px;">🍃 Hide a Note Under Leaves</h3>
        <textarea id="note-input" class="game-input" placeholder="Write a sweet note to hide in the garden..." style="min-height:80px;resize:none;"></textarea>
        <button onclick="window._hideNote()" class="btn-primary" style="margin-top:10px;width:100%;font-size:14px;">🌿 Hide in Garden</button>
      </div>

    </div>
    ${renderNavBar('garden')}
  </div>`;

  setupGardenEvents();
}

function getMoodWeather(myMood, partnerMood) {
  const moods = [myMood.mood, partnerMood.mood];
  if (moods.includes('sad')) return { icon: '🌧️', label: 'Rainy', desc: 'Gentle rain nourishes the plants', overlay: 'rgba(0,50,100,0.3)' };
  if (moods.every(m => m === 'calm')) return { icon: '🌤️', label: 'Peaceful', desc: 'A calm breeze rustles the lavender', overlay: 'rgba(100,200,150,0.1)' };
  if (moods.includes('happy') || moods.includes('excited')) return { icon: '☀️', label: 'Sunny', desc: 'Sunflowers turn towards the light', overlay: 'rgba(255,200,0,0.1)' };
  if (moods.includes('in_love')) return { icon: '🦋', label: 'Magical', desc: 'Fireflies dance among the flowers', overlay: 'rgba(255,100,200,0.15)' };
  if (moods.includes('anxious')) return { icon: '💨', label: 'Breezy', desc: 'Wind stirs the leaves', overlay: 'rgba(200,200,200,0.1)' };
  if (moods.includes('tired')) return { icon: '🌅', label: 'Dusk', desc: 'Golden hour settles over the garden', overlay: 'rgba(200,100,0,0.15)' };
  return { icon: '🌸', label: 'Beautiful', desc: 'Your garden is thriving', overlay: 'rgba(255,150,200,0.1)' };
}

function setupGardenEvents() {
  window._plantSeed = (type, emoji, label) => {
    const myName = GameState.getMyName();
    const plant = { type, emoji, label, plantedBy: myName, size: 1, wateredAt: Date.now() };
    GameState.addPlant(plant);
    window.showToast(`🌱 ${label} planted! Water it to grow!`);
    window.navigate('garden');
  };

  window._waterPlant = (index) => {
    GameState.update('garden', g => {
      if (g.plants[index]) {
        g.plants[index].size = Math.min(4, (g.plants[index].size || 1) + 1);
        g.plants[index].wateredAt = Date.now();
      }
      return g;
    });
    window.showToast('💧 Plant watered! It\'s growing!');
    window.navigate('garden');
  };

  window._waterAll = () => {
    GameState.update('garden', g => {
      g.plants = g.plants.map(p => ({ ...p, size: Math.min(4, (p.size || 1) + 1), wateredAt: Date.now() }));
      return g;
    });
    window.showToast('💧 All plants watered! They love you!');
    window.navigate('garden');
  };

  window._hideNote = () => {
    const note = document.getElementById('note-input')?.value.trim();
    if (!note) { window.showToast('Write a note first! 🍃'); return; }
    const myName = GameState.getMyName();
    GameState.addMessage({ type: 'garden_note', from: myName, text: note, emoji: '🍃' });
    document.getElementById('note-input').value = '';
    window.showToast('🍃 Note hidden in the garden!');
  };
}
