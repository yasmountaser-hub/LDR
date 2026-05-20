import { GameState } from '../state.js';
import { renderNavBar } from './nav.js';

// UNLIMITED Truth & Dare library
const TRUTHS = [
  "What's something you've never told me but think I'd love to know?",
  "What moment this week made you feel closest to me?",
  "What's one tiny habit of mine that secretly makes you smile?",
  "When did you first realize you really liked me?",
  "What's a fear you haven't told many people about?",
  "Describe our relationship in exactly three words.",
  "What's something I do that makes you feel safe?",
  "What's a compliment you've been too shy to give me?",
  "If today was our last day together, what would you say?",
  "What does 'home' feel like to you right now?",
  "What's something you want to be better at, for yourself?",
  "If you could change one thing about how we communicate, what would it be?",
  "What's a memory with me that always makes you warm inside?",
  "When you're quiet around me, what are you usually thinking?",
  "What do you wish I understood about you more deeply?",
  "What song reminds you of us? Why?",
  "What's one thing you love about yourself?",
  "If I had a superpower I didn't know about, what do you think it would be?",
  "What's been weighing on you lately that you haven't said aloud?",
  "What does love feel like in your body?",
  "What's the smallest thing I could do to make a hard day better for you?",
  "What's one dream you've almost given up on, but haven't quite?",
  "What makes you feel truly seen?",
  "Is there something you want more of in our relationship?",
  "What's your favourite quiet moment we've shared?",
  "What do you think your love language is, and does it match what I give you?",
  "What's one thing you're proud of this week, even if it's tiny?",
  "What's the funniest misunderstanding we've ever had?",
  "What's something you find hard to ask for, but secretly need?",
  "How do you feel right now, in one colour?",
  "What's a part of yourself you're still figuring out?",
  "What's something I said that stuck with you, in a good way?",
  "When you think about the future, am I in it? What does it look like?",
  "What's something you do alone that makes you feel like yourself?",
  "What's the most romantic thing someone could do for you (not gifts)?",
  "What's one insecurity you've been working on?",
  "What does 'enough' feel like to you?",
  "Is there anything you need to forgive yourself for?",
  "What kind of partner do you want to be? Are you being that person?",
  "What's one thing you want us to experience together someday?",
  "When did you last feel genuinely happy? What were you doing?",
  "What's a small pleasure that restores you when you're low?",
  "What's something you appreciate about distance — and what do you miss most?",
  "What does a perfect low-effort day look like to you?",
  "What's one thing you'd say to your 16-year-old self?",
  "What's the hardest part of loving someone from far away?",
  "What do you need more of right now — space, closeness, or something else?",
  "What would you do if you knew you couldn't fail?",
  "What's something about the world that still makes you feel wonder?",
  "What's a personal value you never compromise on?",
];

const DARES = [
  "Send me one voice note right now — just breathing or humming. No words.",
  "Screenshot your current playlist and send it.",
  "Tell me three things you can see from where you're sitting.",
  "Take a photo of something beautiful in your room and describe it.",
  "Write a haiku about our relationship (5-7-5 syllables).",
  "Draw a portrait of me in 30 seconds and send it.",
  "Describe the last thing that made you genuinely laugh.",
  "Tell me something in a language you barely know.",
  "Send me a voice note of you saying something kind to yourself.",
  "Name five things you love about yourself. Out loud. Right now.",
  "Tell me a joke. The worse, the better.",
  "Describe how I smell (from memory). Be specific.",
  "Invent a nickname for me right now and explain it.",
  "Tell me one thing you're going to do tomorrow, just for you.",
  "Send me the last song in your recently played.",
  "Describe our relationship as a film genre.",
  "Say something you've been meaning to say but kept forgetting.",
  "Teach me one thing — anything — in under two minutes.",
  "Send a selfie with the most ridiculous expression you can make.",
  "Read me the last text you sent someone (that you're comfortable sharing).",
  "Tell me a compliment you got recently that you actually believed.",
  "Do a 30-second guided breathing exercise with me. Count together.",
  "Name three things you're grateful for right now, quickly.",
  "Describe your perfect morning in detail.",
  "Send me your current favourite meme.",
  "Write a 3-line love poem. It doesn't have to be good.",
  "Describe me to a stranger in 3 sentences.",
  "Pick a song and tell me which part reminds you of us.",
  "Share something you made, wrote, or created recently.",
  "Tell me one true thing about right now.",
  "Sit in silence with me for 60 seconds. Just breathe.",
  "Say one thing you're looking forward to this week.",
  "Tell me your honest rating of your mood today (0-10) and one word why.",
  "Share a screenshot of your camera roll from last week (one you like).",
  "Give me a window into where you are — describe the sounds.",
  "Do something small right now that you've been putting off.",
  "Write me a two-sentence pep talk as if you were your own best friend.",
  "Tell me something you've changed your mind about.",
  "Describe what love looks like to you, in a totally non-romantic way.",
  "Name something you used to be afraid of that no longer scares you.",
  "Show me your current lock screen and explain why you chose it.",
  "Text someone you haven't spoken to in a while — right now.",
  "Tell me the plot of a dream you remember.",
  "Stand up and stretch for 30 seconds. Tell me if you feel different.",
  "Drink a full glass of water. Tell me when you've done it.",
  "Say one nice thing about yourself out loud. Then tell me what it was.",
  "Pick a word that describes today and explain it in 30 seconds.",
  "Send me an emoji that captures your exact energy right now.",
  "Tell me one way you've grown in the last year.",
  "Plan our next 'date' — even if it's just texting while watching the same show.",
];

export function renderTruthDare(root, params = {}) {
  let mode = params.mode || null; // 'truth' or 'dare'
  let currentCard = params.card || null;

  function render() {
    root.innerHTML = `
    <div style="height:100vh;display:flex;flex-direction:column;color:white;overflow:hidden;">

      <div style="padding:20px 20px 16px;flex-shrink:0;">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
          <button onclick="window.navigate('home')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
          <div>
            <h1 style="font-size:22px;font-weight:900;">Truth or Dare 🎴</h1>
            <p style="color:rgba(255,255,255,0.5);font-size:12px;">${TRUTHS.length + DARES.length} cards — always something new</p>
          </div>
        </div>

        <!-- Mode selector -->
        <div style="display:flex;gap:12px;margin-bottom:24px;">
          <button onclick="window._tdPick('truth')" style="flex:1;padding:16px;border-radius:20px;border:2px solid ${mode==='truth'?'#9C88FF':'rgba(255,255,255,0.15)'};background:${mode==='truth'?'rgba(156,136,255,0.2)':'rgba(255,255,255,0.06)'};color:white;font-family:'Nunito',sans-serif;font-weight:800;font-size:16px;cursor:pointer;transition:all 0.3s;">
            💭 Truth
          </button>
          <button onclick="window._tdPick('dare')" style="flex:1;padding:16px;border-radius:20px;border:2px solid ${mode==='dare'?'#FF6B9D':'rgba(255,255,255,0.15)'};background:${mode==='dare'?'rgba(255,107,157,0.2)':'rgba(255,255,255,0.06)'};color:white;font-family:'Nunito',sans-serif;font-weight:800;font-size:16px;cursor:pointer;transition:all 0.3s;">
            🔥 Dare
          </button>
        </div>
      </div>

      <!-- Card area -->
      <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 20px;overflow:hidden;">
        ${currentCard ? `
          <div id="td-card" style="background:linear-gradient(135deg,${mode==='truth'?'rgba(156,136,255,0.25),rgba(196,77,255,0.25)':'rgba(255,107,157,0.25),rgba(255,80,80,0.25)'});border:2px solid ${mode==='truth'?'rgba(156,136,255,0.4)':'rgba(255,107,157,0.4)'};border-radius:28px;padding:32px 24px;text-align:center;max-width:380px;width:100%;box-shadow:0 0 60px ${mode==='truth'?'rgba(156,136,255,0.2)':'rgba(255,107,157,0.2)'};">
            <div style="font-size:52px;margin-bottom:16px;">${mode==='truth'?'💭':'🔥'}</div>
            <div style="font-size:11px;font-weight:800;letter-spacing:3px;color:${mode==='truth'?'#9C88FF':'#FF6B9D'};margin-bottom:14px;">${mode?.toUpperCase()}</div>
            <p style="font-size:17px;line-height:1.7;font-weight:600;">${currentCard}</p>
          </div>
          <button onclick="window._tdNext()" style="margin-top:20px;background:linear-gradient(135deg,${mode==='truth'?'#9C88FF,#c44dff':'#ff6b9d,#ff4444'});border:none;color:white;border-radius:50px;padding:14px 36px;font-family:'Nunito',sans-serif;font-weight:800;font-size:16px;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,0.3);">
            🔀 Next Card
          </button>
        ` : `
          <div style="text-align:center;color:rgba(255,255,255,0.4);">
            <div style="font-size:64px;margin-bottom:16px;">🎴</div>
            <p style="font-size:16px;font-weight:700;">Pick Truth or Dare above</p>
            <p style="font-size:13px;margin-top:6px;">Then draw a card!</p>
          </div>
        `}
      </div>

      <div style="padding:20px;padding-bottom:max(20px,env(safe-area-inset-bottom));flex-shrink:0;">
        ${renderNavBar('home')}
      </div>
    </div>`;
  }

  window._tdPick = (m) => {
    mode = m;
    const pool = m === 'truth' ? TRUTHS : DARES;
    currentCard = pool[Math.floor(Math.random() * pool.length)];
    render();
  };

  window._tdNext = () => {
    const pool = mode === 'truth' ? TRUTHS : DARES;
    currentCard = pool[Math.floor(Math.random() * pool.length)];
    // Card flip animation
    const card = document.getElementById('td-card');
    if (card) {
      card.style.transform = 'rotateY(90deg)';
      card.style.transition = 'transform 0.2s';
      setTimeout(() => {
        render();
      }, 200);
    } else {
      render();
    }
  };

  render();
}
