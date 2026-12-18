/* demo-layer.js: interviewer walkthrough layer for GST Invoice Checker
   Add <script src="demo-layer.js"></script> just before </body>.
   Share the link with ?tour=1 at the end and the tour starts on its own.
   Edit CONFIG and STEPS below. Press "?" anywhere to bring the note back. */
(() => {
if (window.__demoLayer) return; window.__demoLayer = 1;

const CONFIG = {
  name: 'Esha Bajaj',
  email: 'eshabajaj1626@gmail.com',
  portfolio: 'https://eshabajaj.vercel.app/',
  linkedin: 'https://linkedin.com/in/esha-bajaj',
  thanks: 'Thank you for this assignment. I learnt GST compliance on the go while building this, and if given the chance, I\'d love to keep learning at Masters India.',
  doc: 'https://docs.google.com/document/d/1j1HEX--rrGPg5k1B4L3LHz9vLnMbBcGUNfRiIGvhL8g/edit?usp=sharing',
  appKey: 'gstcc.v3'
};

/* what the AI got wrong, and how it was caught (from my prompts and AI review doc) */
const WRONG = [
  ['Dashboard cards were hidden until data loaded, so a new user saw an empty page', 'opening the app fresh as a first-time user'],
  ['Sample data skipped the edge cases I specified (₹0.50 rounding gap, HSN "48A2", IGST charged with CGST, blank date)', 'checking each sample row against my own list of rules'],
  ['Review & confirm pulled in every invoice, so unchecked ones could be confirmed', 'walking the confirm flow end to end'],
  ['The invoice table needed sideways scrolling on a laptop', 'viewing it on a normal laptop screen'],
  ['The duplicate\'s invoice number broke onto its own line mid-sentence', 'reading the explanation as a user would'],
  ['Dates showed as YYYY-MM-DD, not the Indian DD-MM-YYYY', 'comparing with how Indian invoices are written'],
  ['"Pending" was vague: pending what?', 'asking what a new user would think it meant'],
  ['One screen served two very different users, an owner and a finance team', 'thinking about who actually uses a GST checker'],
  ['Business owner mode opened empty, with nothing to show', 'trying to demo it'],
  ['An amount typed with the letter O ("5OOO") passed as ₹5', 'the edge-case demo data I asked for'],
  ['Mode cards were oversized, and the code depended on the Claude platform', 'reviewing a screenshot and planning deployment']
];

/* ---------- helpers ---------- */
const KEY = 'demoLayer.v2';
let S = { seen: false, min: false };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const $ = (s, r = document) => r.querySelector(s);
const byText = (sel, re) => [...document.querySelectorAll(sel)]
  .filter(e => re.test((e.innerText || '').trim()))
  .sort((a, b) => a.innerText.length - b.innerText.length)[0];
const nav = re => byText('nav.side button', re);
const tap = el => el && el.click();
const wait = ms => new Promise(r => setTimeout(r, ms));
const closePanel = () => { const v = $('#veil'); if (v && getComputedStyle(v).display !== 'none') v.click(); };
async function ensureFinance() {
  const seg = byText('#seg button', /^Finance team$/);
  if (seg) { if (seg.getAttribute('aria-pressed') !== 'true') seg.click(); }
  else tap(byText('#app button', /^Finance team/));
  await wait(200);
}
async function toDashboard() { await ensureFinance(); tap(nav(/^Dashboard/)); await wait(200); }
const LINKS = `Let's talk: <a href="${CONFIG.portfolio}" target="_blank" rel="noopener">eshabajaj.vercel.app</a> ·
  <a href="${CONFIG.linkedin}" target="_blank" rel="noopener">linkedin.com/in/esha-bajaj</a>`;
const SIGN = `<div class="dl-sign"><div class="dl-hand dl-name">${CONFIG.name}</div>${LINKS}</div>`;

/* ---------- tour copy (edit freely) ---------- */
const STEPS = [
  { t: "Hi, I'm Esha", wide: true, b: `This is a 2-minute guided tour of the GST checker I built for this assignment. Here's what you'll see:
    <ol class="dl-plan">
      <li><b>Two modes</b>: one bill for a business owner, bulk invoices for a finance team</li>
      <li><b>Tax at risk</b>: the ₹ number a CFO cares about, up front</li>
      <li><b>Catches</b>: look-alike duplicates and wrong GSTINs, explained in plain words</li>
      <li><b>Team flow</b>: fix queue, review before filing, who did what</li>
      <li><b>Audit trail</b>: every action logged, nothing hard-deleted</li>
    </ol>
    The app clicks through itself, so just read along. Use → / ← or the buttons. Esc leaves.` },
  { el: () => $('.pick .pk') || $('#seg'), go: async () => { if (!$('.pick')) await ensureFinance(); }, t: 'Two users, one engine',
    b: 'A business owner checks one bill at a time. A finance team checks hundreds. Both use the same rules, with a different screen for each.' },
  { el: () => $('.cards'), go: toDashboard, t: 'Money first, then counts',
    b: '"11 need a fix" is a count. <b>₹ tax at risk</b> is the number a CFO asks about, so it gets its own tile.' },
  { el: () => [byText('tr', /^SS\/1041/), byText('tr', /^SS-1041/)], go: toDashboard, t: 'Duplicate catch',
    b: 'SS/1041 and SS-1041 have the same supplier and the same ₹936, two days apart. Case, spaces, "/" and "-" are ignored when comparing, so the tax isn\'t claimed twice.' },
  { el: () => byText('tr', /^KP\/1187/), go: toDashboard, t: "A GSTIN that looks fine but isn't",
    b: 'This one is 14 characters. BK/310 has a Y where the Z must be. <b>Click any row</b>: each issue is explained in plain words with a suggested fix.' },
  { el: () => nav(/^Issues/), go: async () => { await ensureFinance(); tap(nav(/^Issues/)); }, t: 'Fix the biggest ₹ first',
    b: 'The Issues queue is where the team works through fixes before the filing deadline.' },
  { el: () => nav(/^Review/), go: async () => { await ensureFinance(); tap(nav(/^Review/)); }, t: 'A second pair of eyes',
    b: 'Fixes get reviewed and confirmed before filing, so nothing goes out on one person\'s word alone.' },
  { el: () => byText('div', /^Working as\s/), go: ensureFinance, t: 'Be someone else',
    b: 'Switch the user here. Every action is tagged with who did it and their role.' },
  { el: () => nav(/^Activity/), go: async () => { await ensureFinance(); tap(nav(/^Activity/)); }, t: 'Nothing disappears',
    b: 'Every edit, undo and cancel is logged with user, role and time. Cancelled bills are kept, never hard-deleted. Auditors love this.' },
  { t: "That's the tour!", wide: true, end: true, b: `${CONFIG.thanks}${SIGN}` }
];

/* ---------- styles ---------- */
const font = document.createElement('link');
font.rel = 'stylesheet';
font.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&display=block';
document.head.appendChild(font);
const css = document.createElement('style');
css.textContent = `
.dl-hand{font-family:'Caveat','Comic Sans MS',cursive}
#dl-card{position:fixed;right:22px;bottom:22px;width:300px;z-index:99990;background:#fff8c4;color:#2b2b2b;
  border-radius:3px 14px 4px 12px;padding:18px 16px 14px;box-shadow:0 10px 30px rgba(0,0,0,.18),inset 0 -6px 0 rgba(0,0,0,.04);
  transform:rotate(-1.5deg);font:14px/1.45 system-ui,sans-serif;backface-visibility:hidden;-webkit-font-smoothing:antialiased}
#dl-card:before{content:'';position:absolute;top:-11px;left:50%;width:90px;height:22px;margin-left:-45px;
  background:rgba(255,255,255,.55);border:1px solid rgba(0,0,0,.06)}
#dl-card h3{margin:0 0 2px;font-size:27px;line-height:1}
#dl-card .sub{font-size:19px;color:#6b5d00;margin-bottom:8px;line-height:1.1}
#dl-card ul{margin:0 0 12px;padding-left:18px;font-size:13px}
#dl-card .row{display:flex;gap:6px;flex-wrap:wrap}
#dl-card .x{position:absolute;right:8px;top:6px;border:0;background:none;font-size:18px;cursor:pointer;color:#8a7a00}
.dl-btn{border:2px solid #2b2b2b;background:#fff;border-radius:255px 15px 225px 15px/15px 225px 15px 255px;
  padding:6px 12px;font:600 13px system-ui,sans-serif;cursor:pointer;color:#2b2b2b}
.dl-btn:hover{box-shadow:3px 3px 0 #2b2b2b}
.dl-btn.go{background:#2b2b2b;color:#fff8c4}
.dl-sign{margin-top:12px;padding-top:10px;border-top:1px dashed rgba(0,0,0,.25);font-size:13px}
.dl-sign a{color:#c2255c}
.dl-name{font-size:25px;line-height:1;margin-bottom:2px}
#dl-pill{position:fixed;right:22px;bottom:22px;z-index:99990;display:none}
#dl-pill .dl-btn{font:700 20px 'Caveat',cursive;background:#fff8c4;box-shadow:3px 3px 0 #2b2b2b}
#dl-arrow{position:fixed;z-index:99989;right:150px;pointer-events:none;width:150px;opacity:.9}
#dl-arrow span{display:block;font:700 22px 'Caveat',cursive;color:#d6336c;margin-left:6px}
#dl-shade{position:fixed;z-index:99991;border-radius:10px;box-shadow:0 0 0 9999px rgba(20,20,30,.55);pointer-events:none}
#dl-shade.none{left:50%!important;top:50%!important;width:0!important;height:0!important}
#dl-ring{position:fixed;z-index:99992;pointer-events:none}
#dl-tip{position:fixed;z-index:99993;width:320px;background:#fff;color:#222;border-radius:14px;padding:16px 18px 12px;
  box-shadow:0 18px 50px rgba(0,0,0,.3);font:14px/1.5 system-ui,sans-serif}
#dl-tip.wide{width:440px}
#dl-tip h4{margin:0 0 4px;font:700 28px/1.1 'Caveat',cursive;color:#d6336c}
#dl-tip .dl-plan{margin:8px 0 10px;padding-left:20px}
#dl-tip .dl-plan li{margin:3px 0}
#dl-tip .ft{display:flex;align-items:center;gap:6px;margin-top:12px}
#dl-tip .n{flex:1;font:600 17px 'Caveat',cursive;color:#888}
#dl-tip .dots{display:flex;gap:4px;margin-top:10px}
#dl-tip .dots i{width:6px;height:6px;border-radius:50%;background:#ddd}
#dl-tip .dots i.on{background:#d6336c;width:16px;border-radius:9px}
#dl-modal{position:fixed;inset:0;z-index:99995;background:rgba(30,25,15,.5);display:none;align-items:center;justify-content:center;padding:16px}
#dl-modal.on{display:flex;animation:dlfade .2s ease}
@keyframes dlfade{from{opacity:0}to{opacity:1}}
#dl-modal .box{position:relative;width:min(600px,100%);max-height:88vh;display:flex;flex-direction:column;overflow:hidden;
  background:#fffdf6 radial-gradient(#e9e2cf 1px,transparent 1.2px) 0 0/18px 18px;color:#2b2b2b;
  border:2px solid #2b2b2b;border-radius:255px 18px 225px 18px/18px 225px 18px 255px;box-shadow:6px 6px 0 #2b2b2b;
  font:14px/1.55 system-ui,sans-serif}
#dl-modal .dl-m-hd{padding:24px 28px 10px;position:relative}
#dl-modal .dl-m-eyebrow{font:700 20px 'Caveat',cursive;color:#d6336c}
#dl-modal h2{margin:0;font:700 36px/1.05 'Caveat',cursive;display:inline;background:linear-gradient(transparent 60%,#ffe066 60%,#ffe066 90%,transparent 90%)}
#dl-modal .dl-m-meta{margin-top:6px;color:#6b6457;font-size:13px}
#dl-modal .dl-m-stats{display:flex;gap:12px;margin:16px 0 6px;flex-wrap:wrap}
#dl-modal .dl-m-stats div{padding:8px 14px 9px;min-width:110px;box-shadow:2px 3px 0 rgba(0,0,0,.12);border-radius:2px 8px 3px 6px}
#dl-modal .dl-m-stats div:nth-child(1){background:#fff3a8;transform:rotate(-2deg)}
#dl-modal .dl-m-stats div:nth-child(2){background:#ffd6e5;transform:rotate(1.5deg)}
#dl-modal .dl-m-stats div:nth-child(3){background:#d3ecff;transform:rotate(-1deg)}
#dl-modal .dl-m-stats b{display:block;font:700 30px/1 'Caveat',cursive}
#dl-modal .dl-m-stats span{font-size:12px;color:#4a4436}
#dl-modal .dl-m-bd{padding:4px 28px 12px;overflow:auto}
#dl-modal .dl-m-sec{margin:0;padding:14px 0 6px;background:none}
#dl-modal h5{margin:0 0 4px;font:700 23px/1.1 'Caveat',cursive;color:#d6336c}
#dl-modal h5:after{content:'';display:block;width:64px;height:6px;margin-top:1px;
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 6'%3E%3Cpath d='M1 4 C 12 1, 22 6, 33 3 S 52 1, 63 4' fill='none' stroke='%23d6336c' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E") no-repeat}
#dl-modal p{margin:0}
#dl-modal .dl-m-wrong{list-style:none;margin:10px 0 0;padding:0;counter-reset:w}
#dl-modal .dl-m-wrong li{display:grid;grid-template-columns:30px 1fr;gap:1px 10px;padding:8px 0;border-top:1px dashed #d9d1bd;counter-increment:w}
#dl-modal .dl-m-wrong li:first-child{border-top:0}
#dl-modal .dl-m-wrong li:before{content:counter(w);grid-row:span 2;width:26px;height:26px;display:flex;align-items:center;justify-content:center;
  font:700 18px/1 'Caveat',cursive;color:#c92a2a;border:2px solid #c92a2a;border-radius:50% 45% 55% 48%}
#dl-modal .dl-m-wrong .dl-m-c{font:600 17px/1.2 'Caveat',cursive;color:#2b8a3e}
#dl-modal .dl-m-wrong .dl-m-c:before{content:'✓ caught by '}
#dl-modal .dl-m-ft{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:12px 28px 16px;border-top:2px dashed #2b2b2b;background:rgba(255,248,196,.7)}
#dl-modal .dl-m-who{flex:1;min-width:170px;font-size:12.5px;color:#6b6457;line-height:1.3}
#dl-modal .dl-m-who b{display:block;font:700 24px/1 'Caveat',cursive;color:#2b2b2b}
#dl-modal .dl-m-ft a{text-decoration:none}
#dl-modal .x{position:absolute;right:18px;top:14px;border:0;background:none;cursor:pointer;width:32px;height:32px;padding:0}
#dl-modal .x svg{width:22px;height:22px}
@media(max-width:560px){#dl-modal .dl-m-hd,#dl-modal .dl-m-bd,#dl-modal .dl-m-ft{padding-left:18px;padding-right:18px}}
#dl-toast{position:fixed;left:50%;bottom:28px;transform:translate(-50%,120px);z-index:99996;background:#2b2b2b;color:#fff8c4;
  padding:10px 18px;border-radius:12px;font:700 22px 'Caveat',cursive;transition:transform .35s ease}
#dl-toast.on{transform:translate(-50%,0)}
.dl-conf{position:fixed;top:-10px;width:9px;height:14px;z-index:99997;pointer-events:none;animation:dlfall linear forwards}
#dl-welcome{position:relative;margin-top:20px;display:grid;grid-template-columns:1fr 170px;gap:18px;align-items:start}
#dl-welcome .dl-w-pick{position:absolute;right:60px;top:-82px;display:flex;flex-direction:row-reverse;align-items:flex-start;gap:2px;pointer-events:none}
#dl-welcome .dl-w-pick svg{width:46px;height:40px;transform:scaleX(-1)}
#dl-welcome .dl-w-pick span{font:700 20px/1 'Caveat',cursive;color:#d6336c;margin-top:16px}
#dl-welcome .dl-w-note{position:relative;margin-top:14px;background:#fff8c4;border-radius:3px 14px 4px 12px;padding:18px 22px 14px;
  box-shadow:0 10px 26px rgba(0,0,0,.12),inset 0 -6px 0 rgba(0,0,0,.04);transform:rotate(-.8deg);color:#2b2b2b;font:14px/1.5 system-ui,sans-serif;backface-visibility:hidden}
#dl-welcome .dl-w-note:before{content:'';position:absolute;top:-11px;left:40px;width:90px;height:22px;background:rgba(255,255,255,.6);border:1px solid rgba(0,0,0,.06);transform:rotate(-3deg)}
#dl-welcome .dl-w-hi{font-size:32px;line-height:1;margin-bottom:6px}
#dl-welcome .dl-w-hi u{text-decoration:none;background:linear-gradient(transparent 62%,#ffd8e6 62%,#ffd8e6 92%,transparent 92%)}
#dl-welcome p{margin:0 0 12px;max-width:520px}
#dl-welcome .dl-w-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}
#dl-welcome .dl-w-chips span{font:600 12px system-ui,sans-serif;padding:3px 10px;border:1.5px dashed #2b2b2b;border-radius:999px;background:#fffdf2}
#dl-welcome .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
#dl-welcome .dl-btn.go{font-size:14px;padding:8px 16px}
#dl-welcome .dl-w-or{font-size:19px;color:#8a7a00;margin-top:10px}
#dl-welcome .dl-w-art{display:flex;flex-direction:column;align-items:center;gap:4px;padding-top:6px}
#dl-welcome .dl-w-art svg{display:block}
#dl-welcome .dl-w-art .dl-w-cap{font:700 18px/1.1 'Caveat',cursive;color:#2b8a3e;text-align:center;transform:rotate(-4deg)}
@media(max-width:760px){#dl-welcome{grid-template-columns:1fr}#dl-welcome .dl-w-art,#dl-welcome .dl-w-pick{display:none}}
@keyframes dlfall{to{transform:translateY(110vh) rotate(720deg)}}
@media(max-width:700px){#dl-arrow{display:none}#dl-card{width:auto;left:12px;right:12px}#dl-tip.wide{width:320px}}
`;
document.head.appendChild(css);

/* ---------- doodle svgs ---------- */
const ARROW = `<svg viewBox="0 0 150 80" fill="none" stroke="#d6336c" stroke-width="3" stroke-linecap="round">
  <path d="M10 14 C 60 0, 120 12, 128 70"/><path d="M116 58 L128 72 L138 56"/></svg>`;
const RING = (w, h) => `<svg width="${w + 24}" height="${h + 24}" viewBox="0 0 ${w + 24} ${h + 24}" fill="none"
  stroke="#ffd43b" stroke-width="3.5" stroke-linecap="round" style="overflow:visible">
  <path d="M${w * 0.15 + 12} 8 C ${w * 0.6} 0, ${w + 22} 4, ${w + 18} ${h / 2 + 12} S ${w * 0.7} ${h + 24}, ${w * 0.3} ${h + 18}
  S 2 ${h * 0.6}, 8 ${h * 0.35} S ${w * 0.3} 2, ${w * 0.55} 6"/></svg>`;

/* ---------- corner sticky note ---------- */
const card = document.createElement('div'); card.id = 'dl-card';
const pill = document.createElement('div'); pill.id = 'dl-pill';
pill.innerHTML = `<button class="dl-btn">tour &amp; notes</button>`;
const arrow = document.createElement('div'); arrow.id = 'dl-arrow';
arrow.innerHTML = `<span>psst… start here!</span>${ARROW}`;
document.body.append(card, pill, arrow);

function drawCard(after) {
  card.innerHTML = after ? `<button class="x" title="Minimise">–</button>
    <h3 class="dl-hand">Thanks for looking!</h3>
    <p style="margin:6px 0 0">${CONFIG.thanks}</p>${SIGN}
    <div class="row" style="margin-top:12px">
      <button class="dl-btn" data-d="tour">Replay tour</button>
      <button class="dl-btn" data-d="build">Behind the build</button>
    </div>` : `<button class="x" title="Minimise">–</button>
    <h3 class="dl-hand">Hi there, interviewer!</h3>
    <div class="sub dl-hand">I'm ${CONFIG.name}, and I built this. Here's what you can do:</div>
    <ul>
      <li>Take a 2-minute guided tour (the app clicks itself)</li>
      <li>Reset to fresh sample data anytime and try things</li>
      <li>See how I built it and what the AI got wrong</li>
    </ul>
    <div class="row">
      <button class="dl-btn go" data-d="tour">Start the tour</button>
      <button class="dl-btn" data-d="reset">Fresh demo data</button>
      <button class="dl-btn" data-d="build">Behind the build</button>
    </div>${SIGN}`;
}
function showCard(on) {
  S.min = !on; save();
  card.style.display = on ? '' : 'none';
  pill.style.display = on ? 'none' : 'block';
  if (!on) arrow.style.display = 'none';
}
const placeArrow = () => {
  arrow.style.bottom = card.offsetHeight + 18 + 'px';
  arrow.style.display = innerHeight < card.offsetHeight + 160 ? 'none' : '';
};
card.addEventListener('click', e => {
  if (e.target.closest('.x')) return showCard(false);
  const d = e.target.closest('[data-d]')?.dataset.d;
  if (!d) return;
  arrow.style.display = 'none'; S.seen = true; save();
  if (d === 'tour') tour.start();
  if (d === 'reset') resetDemo();
  if (d === 'build') openModal();
});
pill.onclick = () => showCard(true);

let armed = 0;
async function resetDemo() {
  const b = card.querySelector('[data-d="reset"]');
  if (!armed) { armed = 1; b.textContent = 'Sure? Click again'; setTimeout(() => { armed = 0; b.textContent = 'Fresh demo data'; }, 2500); return; }
  b.textContent = 'Resetting…'; b.disabled = true;
  // Shared data lives on the server: clear it there, then the app reloads the demo bills.
  try { await fetch('api/reset', { method: 'POST' }); } catch (e) {}
  try { localStorage.removeItem(CONFIG.appKey); } catch (e) {}
  location.reload();
}

/* ---------- toast + confetti ---------- */
const toastEl = document.createElement('div'); toastEl.id = 'dl-toast'; document.body.appendChild(toastEl);
let tt;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 3000); }
function confetti() {
  const c = ['#d6336c', '#ffd43b', '#4dabf7', '#51cf66', '#845ef7'];
  for (let i = 0; i < 90; i++) {
    const p = document.createElement('i'); p.className = 'dl-conf';
    p.style.left = Math.random() * 100 + 'vw'; p.style.background = c[i % 5];
    p.style.animationDuration = 1.6 + Math.random() * 1.8 + 's'; p.style.animationDelay = Math.random() * .4 + 's';
    document.body.appendChild(p); setTimeout(() => p.remove(), 4200);
  }
}
let lastLog = null;
new MutationObserver(() => {
  const a = nav(/^Activity/); const n = a ? parseInt(a.innerText.replace(/\D/g, '')) : null;
  if (n != null && lastLog != null && n > lastLog) toast('Logged. Check the Activity log, your name is on it');
  if (n != null) lastLog = n;
  if (typeof tour !== 'undefined') mountWelcome();
}).observe(document.body, { subtree: true, childList: true, characterData: true });

/* ---------- first-screen welcome (the mode picker) ---------- */
const BILL = `<svg width="120" height="140" viewBox="0 0 120 140" fill="none" stroke="#2b2b2b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M22 10 L96 8 L98 118 L88 112 L78 120 L68 112 L58 121 L48 113 L38 121 L28 113 L20 119 Z" fill="#fff"/>
  <path d="M34 28 H82"/><path d="M34 42 H70"/><path d="M34 56 H78"/><path d="M34 70 H62"/>
  <path d="M60 88 H84" stroke="#d6336c"/><path d="M36 86 l7 7 l13 -15" stroke="#2b8a3e" stroke-width="3"/>
  <circle cx="92" cy="104" r="16" fill="rgba(255,212,59,.35)"/><path d="M103 116 L114 128" stroke-width="3.5"/>
  <path d="M8 34 l4 -8 l4 8 l-4 8z M108 20 l3 -6 l3 6 l-3 6z" fill="#ffd43b" stroke="#2b2b2b" stroke-width="1.5"/></svg>`;
const UP = `<svg viewBox="0 0 46 40" fill="none" stroke="#d6336c" stroke-width="2.6" stroke-linecap="round"><path d="M40 36 C 20 34, 10 22, 12 6"/><path d="M5 13 L12 4 L19 12"/></svg>`;
function mountWelcome() {
  const pick = $('.pick');
  const onPicker = !!pick;
  if (onPicker && !$('#dl-welcome')) {
    const w = document.createElement('div'); w.id = 'dl-welcome';
    w.innerHTML = `<div class="dl-w-pick">${UP}<span>pick one to jump straight in</span></div>
      <div class="dl-w-note">
        <div class="dl-hand dl-w-hi">New here? <u>Hi, I'm ${CONFIG.name.split(' ')[0]}!</u></div>
        <p>I built this GST checker for the assignment. Take the 2-minute tour first: the app clicks through itself while I explain what it catches and why.</p>
        <div class="dl-w-chips"><span>₹ tax at risk</span><span>duplicate catch</span><span>GSTIN checks</span><span>review before filing</span><span>audit trail</span></div>
        <div class="row"><button class="dl-btn go" data-w="tour">Start the 2-min tour →</button><button class="dl-btn" data-w="build">Behind the build</button></div>
        <div class="dl-hand dl-w-or">…or pick a mode above and poke around. You can't break anything.</div>
      </div>
      <div class="dl-w-art">${BILL}<div class="dl-w-cap">every bill,<br>checked before you file</div></div>`;
    w.addEventListener('click', e => {
      const a = e.target.closest('[data-w]')?.dataset.w; if (!a) return;
      e.stopPropagation(); S.seen = true; save();
      if (a === 'tour') tour.start(); else openModal();
    });
    pick.appendChild(w);
  }
  if (onPicker !== mountWelcome.was) {
    mountWelcome.was = onPicker;
    if (tour.on()) return;
    if (onPicker) { card.style.display = 'none'; pill.style.display = 'none'; arrow.style.display = 'none'; }
    else { showCard(!S.min); if (!S.seen) placeArrow(); }
  }
}

/* ---------- tour engine ---------- */
const tour = (() => {
  let i = 0, on = false;
  const shade = document.createElement('div'); shade.id = 'dl-shade';
  const ring = document.createElement('div'); ring.id = 'dl-ring';
  const tip = document.createElement('div'); tip.id = 'dl-tip';
  async function show() {
    const s = STEPS[i];
    closePanel();
    if (s.go) { await s.go(); await wait(250); }
    const el = s.el && s.el();
    const els = (Array.isArray(el) ? el : [el]).filter(Boolean);
    if (s.el && !els.length) { i++; return show(); }
    let r = null;
    if (els.length) {
      els[0].scrollIntoView({ block: 'center' }); await wait(80);
      const rs = els.map(e => e.getBoundingClientRect());
      const l = Math.min(...rs.map(x => x.left)), t = Math.min(...rs.map(x => x.top));
      const rr = Math.max(...rs.map(x => x.right)), b = Math.max(...rs.map(x => x.bottom));
      r = { left: l, top: t, right: rr, bottom: b, width: rr - l, height: b - t };
    }
    if (r) {
      shade.classList.remove('none');
      Object.assign(shade.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' });
      ring.innerHTML = RING(r.width, r.height);
      Object.assign(ring.style, { left: r.left - 12 + 'px', top: r.top - 12 + 'px', display: '' });
    } else { shade.classList.add('none'); ring.style.display = 'none'; }
    tip.className = s.wide ? 'wide' : '';
    tip.innerHTML = `<h4>${s.t}</h4><div>${s.b}</div>
      <div class="dots">${STEPS.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="ft"><span class="n">${i + 1} / ${STEPS.length}</span>
      ${i ? '<button class="dl-btn" data-t="prev">←</button>' : '<button class="dl-btn" data-t="stop">Skip</button>'}
      <button class="dl-btn go" data-t="${s.end ? 'stop' : 'next'}">${s.end ? 'Close' : i ? 'Next →' : "Let's start →"}</button></div>`;
    const W = tip.offsetWidth, H = tip.offsetHeight, vw = innerWidth, vh = innerHeight;
    let L, T;
    if (!r) { L = (vw - W) / 2; T = (vh - H) / 2; }
    else if (r.bottom + H + 24 < vh) { L = r.left; T = r.bottom + 20; }
    else if (r.top - H - 24 > 0) { L = r.left; T = r.top - H - 20; }
    else if (r.right + W + 24 < vw) { L = r.right + 20; T = r.top; }
    else { L = r.left - W - 20; T = r.top; }
    tip.style.left = Math.max(12, Math.min(L, vw - W - 12)) + 'px';
    tip.style.top = Math.max(12, Math.min(T, vh - H - 12)) + 'px';
    if (s.end) confetti();
  }
  function start() { if (on) return; on = true; i = 0; card.style.display = 'none'; pill.style.display = 'none'; arrow.style.display = 'none'; document.body.append(shade, ring, tip); show(); }
  function stop() {
    const finished = i === STEPS.length - 1;
    on = false; shade.remove(); ring.remove(); tip.remove(); closePanel();
    toDashboard(); drawCard(finished); showCard(true); mountWelcome.was = false;
  }
  tip.addEventListener('click', e => {
    const a = e.target.closest('[data-t]')?.dataset.t;
    if (a === 'next') { i++; show(); } else if (a === 'prev') { i--; show(); } else if (a === 'stop') stop();
  });
  addEventListener('keydown', e => {
    if (!on) return;
    if (e.key === 'ArrowRight' && i < STEPS.length - 1) { i++; show(); }
    else if (e.key === 'ArrowLeft' && i > 0) { i--; show(); }
    else if (e.key === 'Escape') stop();
  });
  addEventListener('resize', () => on && show());
  return { start, stop, on: () => on };
})();

/* ---------- behind the build ---------- */
const modal = document.createElement('div'); modal.id = 'dl-modal';
document.body.appendChild(modal);
function openModal() {
  modal.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-label="Behind the build">
    <div class="dl-m-hd"><button class="x" aria-label="Close"><svg viewBox="0 0 22 22" fill="none" stroke="#2b2b2b" stroke-width="2.5" stroke-linecap="round"><path d="M4 5 L18 17"/><path d="M17 4 C 12 9, 9 12, 5 18"/></svg></button>
      <div class="dl-m-eyebrow">Behind the build</div>
      <h2>GST Invoice Compliance Checker</h2>
      <div class="dl-m-meta">Built by ${CONFIG.name} with AI, then checked by hand, bill by bill.</div>
      <div class="dl-m-stats">
        <div><b>11</b><span>AI mistakes caught</span></div>
        <div><b>2</b><span>modes, one engine</span></div>
        <div><b>6</b><span>compliance checks</span></div>
      </div>
    </div>
    <div class="dl-m-bd">
      <div class="dl-m-sec"><h5>How I learned it</h5><p>I learnt GST compliance on the go while building this.</p></div>
      <div class="dl-m-sec"><h5>Who it's for</h5><p>A business owner checking one bill, and a finance team checking hundreds, using the same rules with a different screen for each.</p></div>
      <div class="dl-m-sec"><h5>What the AI got wrong, and how I caught it</h5>
        <p>I found 11 problems by using the app as a real user would, and by asking for test data that pushes every check to its edge.</p>
        <ol class="dl-m-wrong">${WRONG.map(([w, c]) => `<li><span>${w}</span><span class="dl-m-c">${c}</span></li>`).join('')}</ol></div>
      <div class="dl-m-sec"><h5>Edge cases hidden in the sample data</h5><p>Look-alike duplicates (SS/1041 vs SS-1041), a 14-character GSTIN, a Y where the Z must be, and a bill with no date.</p></div>
    </div>
    <div class="dl-m-ft">
      <span class="dl-m-who"><b>${CONFIG.name}</b>${CONFIG.email}</span>
      <a class="dl-btn" href="${CONFIG.portfolio}" target="_blank" rel="noopener">Portfolio</a>
      <a class="dl-btn" href="${CONFIG.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
      <a class="dl-btn go" href="${CONFIG.doc}" target="_blank" rel="noopener">Prompts &amp; full review</a>
    </div></div>`;
  modal.classList.add('on');
}
modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.x')) modal.classList.remove('on'); });

/* ---------- keyboard + boot ---------- */
addEventListener('keydown', e => {
  if (e.key === '?' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) showCard(true);
  if (e.key === 'Escape') modal.classList.remove('on');
});
console.log('%cOpened devtools? My kind of interviewer.', 'font:700 16px cursive;color:#d6336c');
console.log(`%cThe whole app is one file with no framework. Ask me why: ${CONFIG.email}`, 'color:#888');

drawCard(false);
if (S.min) showCard(false);
if (S.seen) arrow.style.display = 'none'; else placeArrow();
mountWelcome();
if (/[?&]tour=1/.test(location.search)) setTimeout(() => tour.start(), 600);
})();
