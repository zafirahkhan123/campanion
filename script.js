/* ===== Utility ===== */
const $ = (q,ctx=document)=>ctx.querySelector(q);
const $$ = (q,ctx=document)=>[...ctx.querySelectorAll(q)];

/* ===== Hero image guarantee =====
   If CSS fails, set background via JS fallback */
(function ensureHeroBG(){
  const heroBG = $('.hero-bg');
  const img = new Image();
  img.onload = ()=>{ heroBG.style.backgroundImage = "url('assets/hero.jpg')"; };
  img.onerror = ()=>{ heroBG.style.background = "#1a1a1a"; };
  img.src = 'assets/hero.jpg';
})();

/* ===== Mobile nav ===== */
$('#ham').addEventListener('click', ()=>{
  const list = $('.links');
  list.style.display = list.style.display ? '' : 'block';
});

/* ===== Login / Signup modal ===== */
const authModal = $('#authModal');
$('#btnLogin').addEventListener('click', ()=>authModal.showModal());
$('#closeAuth').addEventListener('click', ()=>authModal.close());
$$('.tab').forEach(t=>{
  t.addEventListener('click', ()=>{
    $$('.tab').forEach(x=>x.classList.remove('active'));
    t.classList.add('active');
    const tab = t.dataset.tab;
    $$('.panel').forEach(p=>p.classList.remove('active'));
    $(`#${tab}Form`).classList.add('active');
  });
});
$('#loginForm').addEventListener('submit', e=>{
  e.preventDefault();
  authModal.close();
  toast('Welcome back!');
});
$('#signupForm').addEventListener('submit', e=>{
  e.preventDefault();
  authModal.close();
  toast('Account created. 🎉');
});

/* ===== Lost & Found ===== */
const lfModal = $('#lfModal');
$('#addLF').addEventListener('click', ()=>lfModal.showModal());
$('#closeLF').addEventListener('click', ()=>lfModal.close());
const lfList = $('#lfList');
const lfType = $('#lfType'), lfItem = $('#lfItem'), lfLoc = $('#lfLoc'), lfDetails = $('#lfDetails');
const saveLF = $('#saveLF');

function lfGet(){ return JSON.parse(localStorage.getItem('cc_lf')||'[]'); }
function lfSet(x){ localStorage.setItem('cc_lf', JSON.stringify(x)); }
function lfRender(){
  lfList.innerHTML = '';
  lfGet().forEach((it)=>{
    const d = document.createElement('div');
    d.className='card-lf';
    d.innerHTML = `
      <div class="badge">${it.type}</div>
      <h4 style="margin:8px 0 4px">${it.item}</h4>
      <div class="meta">${it.location}</div>
      <p style="opacity:.9">${it.details||''}</p>
    `;
    lfList.appendChild(d);
  });
}
saveLF.addEventListener('click', ()=>{
  if(!lfItem.value || !lfLoc.value) return;
  const list = lfGet();
  list.unshift({type: lfType.value, item: lfItem.value, location: lfLoc.value, details: lfDetails.value});
  lfSet(list);
  lfItem.value = lfLoc.value = lfDetails.value = '';
  lfRender();
  lfModal.close();
  addPoints(10); addBadge('Helper');
  toast('Posted to Lost & Found ✅ (+10 pts)');
});
lfRender();

/* ===== AI Study Buddy (demo tips) ===== */
const aiDict = [
  {k:/physics|chapter|force|newton/i, a:"Think in three layers: (1) Identify system & forces; (2) Draw FBD; (3) Net force = m·a → write axis-wise equations."},
  {k:/chem|organic|reaction|ester/i, a:"Organic tip: Track electron-rich (nucleophile) vs electron-poor (electrophile) sites. Arrow-pushing shows electron flow."},
  {k:/math|calculus|derivative/i, a:"For derivatives, try limits intuition: slope of tangent. Practice chain rule by renaming inner function g(x)."},
  {k:/cs|sorting|time|complexity|big-?o/i, a:"Know O(n log n) group (merge/quick/heap) vs O(n²). Use stable sort when order of equals matters."}
];
const aiAns = $('#aiAnswer');
$('#askAI').addEventListener('click', ()=>{
  const q = $('#aiPrompt').value.trim();
  if(!q) return;
  aiAns.textContent = "Thinking…";
  setTimeout(()=>{
    const hit = aiDict.find(x=>x.k.test(q));
    aiAns.textContent = hit ? hit.a : "Tip: Break it down → key terms, definitions, 1 example, 1 common mistake.";
    addPoints(5); addBadge('Curious');
  }, 500);
});

/* Voice input */
const voiceBtn = $('#voiceBtn');
let rec;
if('webkitSpeechRecognition' in window || 'SpeechRecognition' in window){
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  rec = new R(); rec.lang = 'en-US'; rec.interimResults = false;
  voiceBtn.addEventListener('click', ()=>{ rec.start(); toast('Listening…'); });
  rec.onresult = e => { $('#aiPrompt').value = e.results[0][0].transcript; };
} else {
  voiceBtn.disabled = true; voiceBtn.title = 'Not supported';
}

/* ===== Wellness ===== */
const quotes = [
  "Breathe. You are exactly where you need to be.",
  "Small steps daily become big journeys.",
  "One kind thought at a time.",
  "Progress, not perfection."
];
$('#quote').textContent = quotes[Math.floor(Math.random()*quotes.length)];
$('#playChime').addEventListener('click', ()=>{
  const a = new Audio('https://cdn.pixabay.com/download/audio/2021/11/01/audio_2a5e2b9d63.mp3?filename=soft-bells-ambient-106230.mp3');
  a.play();
});
const circle = $('#breathCircle');
$('#breathe').addEventListener('click', ()=>{
  circle.animate([
    {transform:'scale(1)', opacity:.6},
    {transform:'scale(1.25)', opacity:1, offset:.5},
    {transform:'scale(1)', opacity:.6}
  ], {duration: 6000, iterations: 10});
});

/* ===== Rewards ===== */
const pointsEl = $('#points'), badgesEl = $('#badges');
function getPoints(){ return +(localStorage.getItem('cc_pts')||0); }
function setPoints(v){ localStorage.setItem('cc_pts', v); pointsEl.textContent = v; }
function addPoints(v){ setPoints(getPoints()+v); }
function getBadges(){ return JSON.parse(localStorage.getItem('cc_badges')||'[]'); }
function addBadge(name){
  const b = new Set(getBadges()); if(!b.has(name)){ b.add(name); localStorage.setItem('cc_badges', JSON.stringify([...b])); renderBadges(); }
}
function renderBadges(){
  badgesEl.innerHTML = '';
  getBadges().forEach(n=>{
    const s = document.createElement('span');
    s.className='badge-pill';
    s.textContent = n;
    badgesEl.appendChild(s);
  });
}
setPoints(getPoints()); renderBadges();

/* ===== SOS ===== */
const sosModal = $('#sosModal');
$('#sos').addEventListener('click', ()=>{
  sosModal.showModal();
  if(navigator.vibrate) navigator.vibrate([50,50,50]);
});
$('#closeSos').addEventListener('click', ()=>sosModal.close());

/* ===== Reveal on scroll ===== */
const io = new IntersectionObserver((ents)=>{
  ents.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('show'); });
},{threshold:.15});
$$('.reveal').forEach(x=>io.observe(x));

/* ===== Fairy Dust Particle Trail ===== */
(function fairy(){
  const c = $('#fairy-canvas'), ctx = c.getContext('2d');
  let W,H; const particles=[];
  function resize(){ W= c.width = innerWidth; H = c.height = innerHeight; }
  resize(); addEventListener('resize', resize);
  addEventListener('mousemove', e=>{
    for(let i=0;i<4;i++){
      particles.push({
        x:e.clientX, y:e.clientY,
        vx:(Math.random()-.5)*1.2, vy:(Math.random()-.5)*1.2 - 0.6,
        life: 24 + Math.random()*12,
        r: 1 + Math.random()*2
      });
    }
  });
  function step(){
    ctx.clearRect(0,0,W,H);
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i]; p.x+=p.vx; p.y+=p.vy; p.vy+=0.02; p.life--;
      const g = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*4);
      g.addColorStop(0, `rgba(255,215,0,0.9)`);
      g.addColorStop(1, `rgba(255,69,0,0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x,p.y,p.r*3,0,Math.PI*2); ctx.fill();
      if(p.life<=0) particles.splice(i,1);
    }
    requestAnimationFrame(step);
  }
  step();
})();

/* ===== Language toggle (EN/HI demo) ===== */
const dict = {
  hi: {
    nav_about:'हमारे बारे में', nav_courses:'पाठ्यक्रम', nav_life:'कैंपस लाइफ़',
    nav_ai:'एआई बडी', nav_lost:'लॉस्ट & फाउंड', nav_wellness:'वेलनेस', nav_rewards:'रिवॉर्ड्स', nav_intern:'इंटरनशिप',
    login:'लॉगिन', signup:'साइन अप', hero_sub:'सूचनाएँ, मैप, एआई स्टडी हेल्प और वेलनेस—सब एक जगह।',
    cta_try_ai:'एआई बडी आज़माएँ', cta_explore:'कैंपस देखें',
    about_title:'हमारे बारे में', about_mission:'हमारा उद्देश्य', about_text:'परम्परा और तकनीक का मेल — एक जादुई डिजिटल कैंपस अनुभव।',
    about_stats:'तेज़ तथ्य', courses_title:'पाठ्यक्रम', life_title:'कैंपस लाइफ़',
    ai_title:'एआई स्टडी बडी', voice:'आवाज़', ask:'पूछें', ai_note:'डेमो मोड: लोकल स्मार्ट टिप्स (कोई बाहरी API नहीं)।',
    lost_title:'लॉस्ट & फाउंड', report:'रिपोर्ट', well_title:'वेलनेस कॉर्नर',
    breathe:'1-मिनट श्वास', chime:'घंटी बजाएँ', rew_title:'रिवॉर्ड्स और बैज', points:'अंक',
    rew_hint:'एआई बडी का उपयोग या पोस्ट करके अंक कमाएँ।',
    intern_title:'इंटरनशिप और स्किल्स', report_item:'आइटम रिपोर्ट करें', lf_type:'प्रकार', lf_item:'आइटम',
    lf_loc:'स्थान', lf_details:'विवरण', post:'पोस्ट करें'
  }
};
let lang = localStorage.getItem('cc_lang') || 'en';
function applyLang(){
  if(lang==='hi'){
    $$('[data-i18n]').forEach(n=>{
      const k=n.getAttribute('data-i18n'); if(dict.hi[k]) n.textContent = dict.hi[k];
    });
  } else {
    // reset by reloading static text from DOM? Keep as-is (English default already in HTML).
    // For dynamic nodes (points etc.) we keep as-is.
    location.reload(); // simplest reset to English text
  }
  localStorage.setItem('cc_lang', lang);
}
$('#langToggle').addEventListener('click', ()=>{
  lang = (lang==='en') ? 'hi' : 'en';
  applyLang();
});
if(lang==='hi') applyLang();

/* ===== Tiny toast ===== */
function toast(msg){
  const t = document.createElement('div');
  t.style.cssText = `
    position:fixed;left:50%;bottom:28px;transform:translateX(-50%);
    background:rgba(255,215,0,.95);color:#2b0000;padding:10px 14px;border-radius:12px;
    font-weight:800;box-shadow:0 6px 22px rgba(0,0,0,.4);z-index:60
  `;
  t.textContent = msg; document.body.appendChild(t);
  setTimeout(()=>t.remove(), 1800);
}
