// ===== SHU YERNI O'ZGARTIRISHINGIZ MUMKIN =====
const NAME = "Oydina";
const LETTER = `Oydina,

Seni xafa qilib qo'yganimni bilaman va bundan chin dildan afsusdaman. O'sha paytda so'zlarim va qilgan ishim senga qanday ta'sir qilishini o'ylamadim.

Bahona qidirmoqchi emasman. Xato mendan o'tdi.

Sening kayfiyating, tabassuming va ko'ngling men uchun juda qadrli. Sen xafa bo'lib yursang, mening ham hech narsaga qo'lim bormaydi.

Darrov kechirishing shart emas. Qancha vaqt kerak bo'lsa, kutaman. Faqat bilishingni istadim: men xatoimni tushundim va buni takrorlamaslikka harakat qilaman.

Kechir meni.`;
// ==============================================

const $ = id => document.getElementById(id);
const cv = $('c'), x = cv.getContext('2d');
const N = 4000, R = Math.random, TAU = Math.PI * 2;
let W, H, S, state = 'env', mode = 'byte', since = 0, timers = [];
const P = Array.from({length:N}, () => ({x:0,y:0,tx:0,ty:0,c:'#fff'}));
const stars = Array.from({length:220}, () => [R(), R(), R()]);

function resize(){
  const d = devicePixelRatio || 1;
  W = innerWidth; H = innerHeight; S = Math.min(W/430, H/650, 1.3);
  cv.width = W*d; cv.height = H*d;
  cv.style.width = W+'px'; cv.style.height = H+'px';
  x.setTransform(d,0,0,d,0,0);
  if(state==='env') envelope();
  if(state==='name') nameShape();
  if(state==='kiss') kissShape();
}

// Zarrachalarni butun ekranga sochish
function scatter(){
  since = performance.now()/1000;
  P.forEach(p => { p.x = R()*W; p.y = R()*H; });
  $('intro').classList.remove('on');
  timers.push(setTimeout(() => { if(state==='env') $('intro').classList.add('on'); }, 3500));
}

// Konvert
function envelope(){
  const w = 360*S, h = 220*S, L = W/2-w/2, T = H*.43-h/2;
  const lines = [[0,0,1,0],[1,0,1,1],[1,1,0,1],[0,1,0,0],[0,0,.5,.5],[1,0,.5,.5],[0,1,.36,.51],[1,1,.64,.51]];
  P.forEach((p,i) => {
    if(i < N*.55){
      const l = lines[i%8], t = R();
      p.tx = L+(l[0]+(l[2]-l[0])*t)*w; p.ty = T+(l[1]+(l[3]-l[1])*t)*h; p.c = '#ffcf6b';
      p.flap = i%8===4 || i%8===5;
    } else {
      const u = R(), v = R();
      p.tx = L+u*w; p.ty = T+v*h; p.c = '#8a6220';
      p.flap = v < .5-Math.abs(u-.5);
    }
    p.by = p.ty;
  });
}

// Ism (yozuvni nuqtalarga aylantirish)
function nameShape(){
  const o = document.createElement('canvas'), g = o.getContext('2d');
  o.width = W; o.height = H;
  const size = Math.min(W*.27, 170);
  g.font = `${size}px 'Great Vibes', cursive`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(NAME, W/2, H*.45);
  const d = g.getImageData(0,0,o.width,o.height).data, pts = [];
  for(let y=0;y<o.height;y+=2) for(let X=0;X<o.width;X+=2)
    if(d[(y*o.width+X)*4+3] > 128) pts.push([X,y]);
  P.forEach(p => {
    const q = pts[R()*pts.length|0] || [W/2,H/2];
    p.tx = q[0]; p.ty = q[1]; p.c = R()<.7 ? '#ff9cc2' : '#ffeaf2';
  });
}

// Atirgul (3D nuqtalar)
const rose = P.map((_,i) => {
  if(i < N*.8){
    const layer = i%6, petal = (i/6|0)%5, u = R()*2-1, v = Math.sqrt(R());
    const a = petal*TAU/5 + layer*.7 + u*.75;
    const r = (14+layer*17) * (.35+.65*v) * (1-.12*u*u);
    const y = -150 + layer*7 - Math.pow(v,3)*(62-layer*7)*(1-.35*u*u);
    return [Math.cos(a)*r, y, Math.sin(a)*r, v>.9 ? '#ffb3d1' : layer<3 ? '#ff2f7d' : '#d9246b'];
  }
  if(i < N*.88){ const t = R(); return [Math.sin(t*3)*7+R()*5, -105+t*210, R()*5, '#2fd49a']; }
  const side = i%2 ? 1 : -1, t = R(), wide = Math.sin(t*Math.PI)*22*(R()*2-1);
  return [side*t*70, (side>0?25:55) - t*30 + wide, wide*.4, '#35e6a4'];
});

function draw(ms){
  const T = ms/1000, age = T - since;
  x.globalCompositeOperation = 'source-over';
  x.clearRect(0,0,W,H);
  stars.forEach(s => {
    x.globalAlpha = .25+.5*Math.abs(Math.sin(T+s[2]*9));
    x.fillStyle = '#ffe9d8';
    x.fillRect(s[0]*W, (s[1]*H - T*s[2]*8 % H + H) % H, 1.5, 1.5);
  });
  x.globalAlpha = .85;
  x.globalCompositeOperation = state==='kiss' ? 'source-over' : 'lighter';
  P.forEach((p,i) => {
    if(state==='spiral'){
      const r = (15 + (i%8)*22 + R()*5)*S, a = i*.618*TAU + T*(2.6-(i%8)*.2);
      p.tx = W/2 + Math.cos(a)*r; p.ty = H*.43 + Math.sin(a)*r*.34;
      p.c = i%6 ? '#ff3b7f' : '#ffa6c4';
    }
    if(state==='heart'){
      const t = i*.618*TAU, f = i%3 ? 1 : Math.sqrt(R());
      p.tx = W/2 + 16*Math.pow(Math.sin(t),3)*f*10*S;
      p.ty = H*.38 - (13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*f*10*S;
      p.c = i%4 ? '#ff3b7f' : '#ffc4da';
    }
    if(state==='rose'){
      const q = rose[i], a = T*.6, c = Math.cos(a), s = Math.sin(a);
      const X = q[0]*c - q[2]*s, Z = q[0]*s + q[2]*c;
      p.tx = W/2 + X*S*1.3; p.ty = H*.38 + (q[1] + Z*.38)*S*1.15; p.c = q[3];
    }
    let k = .04 + (i%10)*.008;
    // boshida konvert asta-sekin yig'iladi
    const forming = state==='env' && age < 4;
    if(forming) k *= Math.min(1, Math.max(0, age - (i%25)*.03) / 3);
    if(state==='opening'){
      k = .3;
      if(p.flap) p.ty = H*.43-110*S + (p.by-(H*.43-110*S)) * Math.cos(Math.min(age/1.4,1)*Math.PI);
    }
    p.x += (p.tx-p.x)*k; p.y += (p.ty-p.y)*k;
    x.fillStyle = forming && age < 2.2 ? ['#ff6fa5','#ff9cc2','#fff','#c79bff','#e8557f'][i%5] : p.c;
    const px = p.x + Math.sin(T*3+i)*.8, py = p.y + Math.cos(T*2+i)*.8;
    if(mode==='byte') { const z = forming ? 1.8 + (i%4)*Math.max(0, 1-age/3) : 1.8; x.fillRect(px, py, state==='kiss' ? 3 : z, state==='kiss' ? 3 : z); }
    else if(i%3===0){ x.font = '9px monospace'; x.fillText('01*+#@'[i%6], px, py); }
  });
  x.globalCompositeOperation = 'source-over';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  if(state==='env' || state==='opening'){
    x.globalAlpha = state==='env' ? Math.min(1, Math.max(0, age-2.6)) : 1;
    const flip = state==='opening' ? Math.cos(Math.min(age/1.4,1)*Math.PI) : 1;
    x.fillStyle = '#ff8fbc'; x.font = `${44*S}px serif`;
    x.fillText('♥', W/2, H*.43 - 110*S + 114*S*flip);
    x.fillStyle = '#fff'; x.font = `bold ${44*S}px monospace`;
    x.fillText('FOR YOU', W/2, H*.43 + 55*S);
  }
  if(state==='name'){
    x.globalAlpha = Math.min(Math.max(age-1,0), .85);
    x.fillStyle = '#ffc4da'; x.font = `${Math.min(W*.27,170)}px 'Great Vibes', cursive`;
    x.fillText(NAME, W/2, H*.45);
  }
  requestAnimationFrame(draw);
}

function go(s){
  state = s; since = performance.now()/1000;
  $('intro').classList.remove('on');
  $('letter').classList.toggle('on', s==='letter');
  $('nameNext').classList.toggle('on', s==='name');
  if(s!=='heart' && s!=='kiss'){ $('yes').hidden = $('no').hidden = false; $('no').style.cssText = ''; }
  if(s==='rose') $('ask').textContent = 'Meni kechirasanmi?';
  $('final').classList.toggle('on', s==='rose' || s==='kiss');
  if(s==='kiss') kissShape();
  if(s==='env') envelope();
  if(s==='name') nameShape();
  if(s==='letter'){
    // xat paytida zarralar fonga tarqaladi
    P.forEach((p,i) => { p.tx = R()*W; p.ty = R()*H; p.c = i%5 ? '#4a1830' : '#a8456b'; });
    $('paper').textContent = LETTER;
    $('paper').scrollTop = 0;
  }
}
const later = (s,t) => timers.push(setTimeout(() => go(s), t));

$('open').onclick = () => {
  go('opening');
  later('spiral', 2200);
  later('name', 5200);
};
$('read').onclick = () => go('letter');
$('next').onclick = () => go('rose');
$('again').onclick = () => { timers.forEach(clearTimeout); timers = []; go('env'); scatter(); };
$('yes').onclick = () => {
  go('heart');
  $('final').classList.add('on');
  $('ask').textContent = 'Rahmat, Oydina. Seni juda qadrlayman ♥';
  for(let i=0;i<60;i++) petal(R()*2);
  $('yes').hidden = $('no').hidden = true;
  later('kiss', 2800);
};

// "Yo'q" tugmasi qochib yuradi
function run(e){
  e.preventDefault();
  const n = $('no'), y = $('yes').getBoundingClientRect();
  const w = n.offsetWidth, h = n.offsetHeight;
  let l, t, tries = 0;
  do { l = 10 + R()*(innerWidth-w-20); t = 50 + R()*(innerHeight-h-60); }
  while(++tries < 50 && l < y.right+20 && l+w > y.left-20 && t < y.bottom+20 && t+h > y.top-20);
  n.style.cssText = `position:fixed;left:${l}px;top:${t}px;margin:0;z-index:5`;
}
$('no').onpointerdown = run;
$('no').onclick = e => { if(e.detail===0) run(e); }; // klaviatura uchun

// 💋 stikerini zarrachalardan yig'ish
function kissShape(){
  const size = Math.round(Math.min(W*.75, H*.42)), box = Math.round(size*1.3);
  const o = document.createElement('canvas'), g = o.getContext('2d', {willReadFrequently:true});
  o.width = o.height = box;
  g.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('💋', box/2, box/2);
  const d = g.getImageData(0,0,box,box).data, pts = [];
  const step = Math.max(2, size/72);
  for(let y=0;y<box;y+=step) for(let X=0;X<box;X+=step){
    const k = ((y|0)*box+(X|0))*4;
    if(d[k+3] > 128) pts.push([X-box/2, y-box/2, `rgb(${d[k]},${d[k+1]},${d[k+2]})`]);
  }
  P.forEach((p,i) => {
    const q = pts[i % pts.length];
    p.tx = W/2+q[0]; p.ty = H*.36+q[1]; p.c = q[2];
  });
}

// Yog'ayotgan gulbarg va yurakchalar
function petal(delay){
  const e = document.createElement('span');
  e.className = 'petal'; e.textContent = R()<.5 ? '♥' : '❀';
  e.style.cssText = `left:${R()*100}%;font-size:${10+R()*16}px;animation-duration:${4+R()*4}s;animation-delay:${delay}s`;
  e.onanimationend = () => e.remove();
  document.body.append(e);
}
setInterval(() => { if(state==='rose' && !document.hidden) petal(0); }, 450);

document.querySelectorAll('#modes button').forEach(b => b.onclick = () => {
  mode = b.dataset.m;
  document.querySelectorAll('#modes button').forEach(o => o.classList.toggle('sel', o===b));
});

addEventListener('resize', resize);
resize();
scatter();
document.fonts.load("100px 'Great Vibes'").catch(() => {});
requestAnimationFrame(draw);

// (() => {
//   const canvas = document.getElementById('scene');
//   const ctx = canvas.getContext('2d', { alpha: true });
//   const bgMusic = document.getElementById('bgMusic');
//   const musicBtn = document.getElementById('musicBtn');
//   const musicLabel = document.getElementById('musicLabel');
//   const envelopeUi = document.getElementById('envelopeUi');
//   const openBtn = document.getElementById('openBtn');
//   const cardModal = document.getElementById('cardModal');
//   const continueBtn = document.getElementById('continueBtn');
//   const finalUi = document.getElementById('finalUi');
//   const nextPageBtn = document.getElementById('nextPageBtn');
//   const replayBtn = document.getElementById('replayBtn');

//   const page1 = document.getElementById('page1');
//   const page2 = document.getElementById('page2');

//   const toPage2Btn = document.getElementById('toPage2Btn');
//   const backToPage1Btn = document.getElementById('backToPage1Btn');

//   const backFromPage1Btn = document.getElementById('backFromPage1Btn');
//   const backRoseFromPage2Btn = document.getElementById('backRoseFromPage2Btn');

//   const replayFromPage1Btn = document.getElementById('replayFromPage1Btn');
//   const replayFromPage2Btn = document.getElementById('replayFromPage2Btn');

//   let W = 0, H = 0, DPR = 1;
//   let particles = [];
//   let stars = [];
//   let floatingHearts = [];

//   // Bosqichlar: 'spawn' | 'envelope' | 'card' | 'vortex' | 'name' | 'rose'
//   let stage = 'spawn';
//   let stageStart = 0;
//   let lastTime = 0;
//   let roseSpin = 0;
//   let resizeTimer = 0;
//   let finalShown = false;

//   let envelopeTargets = [];
//   let nameTargets = [];
//   let roseTargets = [];

//   // Musiqa tizimi: avval music.mp3 ni ijro etishga urinadi, bo'lmasa pianino akkordlariga o'tadi
//   let audioCtx = null;
//   let musicPlaying = false;
//   let usingMp3 = false;
//   let synthTimer = 0;
//   let chordStep = 0;

//   const chords = [
//     [261.63, 329.63, 392.00, 493.88],
//     [220.00, 261.63, 329.63, 392.00],
//     [174.61, 220.00, 261.63, 349.23],
//     [196.00, 246.94, 293.66, 392.00]
//   ];

//   function playSoftChord(freqs) {
//     if (!audioCtx || !musicPlaying || usingMp3) return;
//     const now = audioCtx.currentTime;
//     freqs.forEach((f, idx) => {
//       const osc = audioCtx.createOscillator();
//       const gain = audioCtx.createGain();
//       const filter = audioCtx.createBiquadFilter();

//       osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
//       osc.frequency.setValueAtTime(f, now + idx * 0.08);

//       filter.type = 'lowpass';
//       filter.frequency.setValueAtTime(920, now);

//       gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
//       gain.gain.exponentialRampToValueAtTime(0.022, now + idx * 0.08 + 0.45);
//       gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);

//       osc.connect(filter);
//       filter.connect(gain);
//       gain.connect(audioCtx.destination);

//       osc.start(now + idx * 0.08);
//       osc.stop(now + 3.7);
//     });
//   }

//   function startSynthFallback() {
//     usingMp3 = false;
//     if (!audioCtx) {
//       const AudioContext = window.AudioContext || window.webkitAudioContext;
//       if (!AudioContext) return;
//       audioCtx = new AudioContext();
//     }
//     if (audioCtx.state === 'suspended') {
//       audioCtx.resume();
//     }
//     clearInterval(synthTimer);
//     playSoftChord(chords[chordStep % chords.length]);
//     chordStep++;
//     synthTimer = setInterval(() => {
//       if (musicPlaying && !usingMp3) {
//         playSoftChord(chords[chordStep % chords.length]);
//         chordStep++;
//       }
//     }, 3200);
//   }

//   function startMusic(forceMp3Retry = false) {
//     if (!forceMp3Retry && musicPlaying && (usingMp3 || (audioCtx && audioCtx.state === 'running'))) {
//       return;
//     }

//     musicPlaying = true;
//     musicBtn.classList.add('playing');
//     musicLabel.textContent = 'Musiqa: Yoniq';

//     if (bgMusic) {
//       bgMusic.volume = 0.7;
//       const playPromise = bgMusic.play();
//       if (playPromise && typeof playPromise.then === 'function') {
//         playPromise
//           .then(() => {
//             usingMp3 = true;
//             clearInterval(synthTimer);
//             musicLabel.textContent = 'Musiqa: Yoniq';
//           })
//           .catch(() => {
//             if (!usingMp3) {
//               startSynthFallback();
//             }
//           });
//         return;
//       }
//     }
//     startSynthFallback();
//   }

//   function stopMusic() {
//     musicPlaying = false;
//     usingMp3 = false;
//     musicBtn.classList.remove('playing');
//     musicLabel.textContent = 'Musiqa: O‘chiq';
//     clearInterval(synthTimer);
//     if (bgMusic && !bgMusic.paused) {
//       bgMusic.pause();
//     }
//   }

//   function toggleMusic() {
//     if (musicPlaying) stopMusic();
//     else startMusic(true);
//   }

//   function unlockMusicOnInteraction() {
//     if (musicPlaying && usingMp3 && bgMusic && !bgMusic.paused) return;
//     startMusic(true);
//   }

//   const rand = (a, b) => a + Math.random() * (b - a);
//   const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
//   const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
//   const easeOut = t => 1 - Math.pow(1 - t, 3);

//   function getCount() {
//     const area = W * H;
//     if (area < 260000) return 1550;
//     if (area < 550000) return 2050;
//     if (area < 1100000) return 2450;
//     return 2800;
//   }

//   function sampleCanvas(drawFn, step = 2) {
//     const off = document.createElement('canvas');
//     off.width = Math.max(1, Math.floor(W));
//     off.height = Math.max(1, Math.floor(H));
//     const c = off.getContext('2d');
//     drawFn(c, off.width, off.height);

//     const img = c.getImageData(0, 0, off.width, off.height).data;
//     const pts = [];
//     for (let y = 0; y < off.height; y += step) {
//       const row = y * off.width * 4;
//       for (let x = 0; x < off.width; x += step) {
//         const idx = row + x * 4;
//         if (img[idx + 3] > 95) {
//           pts.push({
//             x,
//             y,
//             r: img[idx],
//             g: img[idx + 1],
//             b: img[idx + 2]
//           });
//         }
//       }
//     }
//     return pts;
//   }

//   function createEnvelopePoints() {
//     const cx = W * 0.5;
//     const cy = H * 0.43;
//     const minSide = Math.min(W, H);
//     const scale = clamp(minSide / 520, 0.62, 1.15);
//     const w = clamp(284 * scale, 190, 336);
//     const h = w * 0.64;
//     const left = cx - w / 2;
//     const top = cy - h / 2;
//     const rad = 11 * scale;

//     return sampleCanvas(c => {
//       c.lineCap = 'round';
//       c.lineJoin = 'round';

//       c.strokeStyle = 'rgb(248, 212, 158)';
//       c.lineWidth = 1.65;
//       c.beginPath();
//       c.moveTo(left + rad, top);
//       c.lineTo(left + w - rad, top);
//       c.quadraticCurveTo(left + w, top, left + w, top + rad);
//       c.lineTo(left + w, top + h - rad);
//       c.quadraticCurveTo(left + w, top + h, left + w - rad, top + h);
//       c.lineTo(left + rad, top + h);
//       c.quadraticCurveTo(left, top + h, left, top + h - rad);
//       c.lineTo(left, top + rad);
//       c.quadraticCurveTo(left, top, left + rad, top);
//       c.closePath();
//       c.stroke();

//       c.strokeStyle = 'rgb(255, 192, 224)';
//       c.lineWidth = 1.5;
//       c.beginPath();
//       c.moveTo(left + 3, top + 2);
//       c.lineTo(cx, cy + h * 0.08);
//       c.lineTo(left + w - 3, top + 2);
//       c.stroke();

//       c.strokeStyle = 'rgb(236, 186, 134)';
//       c.lineWidth = 1.35;
//       c.beginPath();
//       c.moveTo(left + 4, top + h - 3);
//       c.lineTo(cx - w * 0.14, cy + h * 0.01);
//       c.moveTo(left + w - 4, top + h - 3);
//       c.lineTo(cx + w * 0.14, cy + h * 0.01);
//       c.stroke();

//       const hs = clamp(12 * scale, 9, 15);
//       const hy = cy - h * 0.01;
//       c.save();
//       c.translate(cx, hy);
//       c.fillStyle = 'rgb(255, 108, 178)';
//       c.beginPath();
//       c.moveTo(0, hs * 0.38);
//       c.bezierCurveTo(-hs * 0.92, -hs * 0.42, -hs * 0.46, -hs * 1.15, 0, -hs * 0.46);
//       c.bezierCurveTo(hs * 0.46, -hs * 1.15, hs * 0.92, -hs * 0.42, 0, hs * 0.38);
//       c.fill();
//       c.restore();

//       c.fillStyle = 'rgb(255, 228, 212)';
//       c.font = `600 ${Math.round(clamp(15 * scale, 11, 19))}px "Manrope", sans-serif`;
//       c.textAlign = 'center';
//       c.textBaseline = 'middle';
//       c.fillText('FOR YOU', cx, cy + h * 0.31);
//     }, 2);
//   }

//   function createNamePoints() {
//     const cx = W * 0.5;
//     const cy = H * 0.46;
//     const fontSize = Math.round(clamp(Math.min(W * 0.21, H * 0.24), 56, 170));

//     return sampleCanvas(c => {
//       c.textAlign = 'center';
//       c.textBaseline = 'middle';
//       c.font = `400 ${fontSize}px "Great Vibes", cursive`;

//       const grad = c.createLinearGradient(cx - fontSize * 1.5, cy, cx + fontSize * 1.5, cy);
//       grad.addColorStop(0, 'rgb(255, 122, 184)');
//       grad.addColorStop(0.5, 'rgb(255, 226, 240)');
//       grad.addColorStop(1, 'rgb(255, 155, 205)');

//       c.fillStyle = grad;
//       c.fillText('Oydina', cx, cy);
//     }, 2);
//   }

//   function createRoseTargets(count) {
//     const cx = W * 0.5;
//     const cy = H * (H < 640 ? 0.31 : 0.34);
//     const scale = clamp(Math.min(W / 660, H / 640), 0.56, 1.15);
//     const list = [];

//     const headCount = Math.floor(count * 0.8);
//     const stemCount = count - headCount;

//     const coreCount = Math.floor(headCount * 0.24);
//     for (let i = 0; i < coreCount; i++) {
//       const t = i / coreCount;
//       const turns = t * Math.PI * 12;
//       const r = (2 + t * 16) * scale;
//       const profile = Math.sin(t * Math.PI * 0.85);
//       const rx = Math.cos(turns) * r * (0.55 + 0.45 * profile);
//       const rz = Math.sin(turns) * r * (0.55 + 0.45 * profile);
//       const ry = (-36 + t * 34) * scale;

//       list.push({
//         cx,
//         cy,
//         rx,
//         ry,
//         rz,
//         color: [255, Math.round(145 + (1 - t) * 85), Math.round(195 + (1 - t) * 50)]
//       });
//     }

//     const petalPoints = headCount - coreCount;
//     const layers = 5;
//     for (let i = 0; i < petalPoints; i++) {
//       const layerIdx = i % layers;
//       const lp = layerIdx / (layers - 1);
//       const petalsInLayer = 5 + layerIdx * 2;
//       const slot = Math.floor((i / petalPoints) * petalsInLayer * layers) % petalsInLayer;
//       const baseAngle = (slot / petalsInLayer) * Math.PI * 2 + layerIdx * 0.62;

//       const u = Math.random();
//       const v = (Math.random() - 0.5) * 2;

//       const baseRadius = (8 + lp * 12) * scale;
//       const expandRadius = (14 + lp * 32) * scale * Math.sin(u * Math.PI * 0.68);
//       const topCurl = Math.pow(u, 2.6) * (6 + lp * 11) * scale;
//       const rDist = baseRadius + expandRadius + topCurl;

//       const petalHeight = (36 + (1 - lp) * 10) * scale;
//       const yBottom = (8 + lp * 5) * scale;
//       const ry = yBottom - u * petalHeight + Math.abs(v) * 6 * scale + Math.pow(u, 3) * (4 + lp * 6) * scale;

//       const angularHalfWidth = (0.48 - lp * 0.06) * Math.sin(Math.pow(u, 0.55) * Math.PI);
//       const ang = baseAngle + v * angularHalfWidth;

//       const rx = Math.cos(ang) * rDist;
//       const rz = Math.sin(ang) * rDist;

//       const isEdge = u > 0.78 || Math.abs(v) > 0.82;
//       const color = isEdge
//         ? [255, Math.round(195 + lp * 42), Math.round(224 + lp * 26)]
//         : [255, Math.round(62 + (1 - lp) * 70 + u * 48), Math.round(138 + (1 - lp) * 52 + u * 36)];

//       list.push({ cx, cy, rx, ry, rz, color });
//     }

//     for (let i = 0; i < stemCount; i++) {
//       const ratio = i / stemCount;
//       if (ratio < 0.14) {
//         const sIdx = i % 5;
//         const sAng = (sIdx / 5) * Math.PI * 2 + 0.25;
//         const u = Math.random();
//         const rad = (6 + u * 20) * scale;
//         const rx = Math.cos(sAng) * rad;
//         const rz = Math.sin(sAng) * rad;
//         const ry = (11 + u * 9) * scale;
//         list.push({ cx, cy, rx, ry, rz, color: [130, 215, 165] });
//       } else if (ratio < 0.58) {
//         const st = (ratio - 0.14) / 0.44;
//         const sy = (12 + st * 104) * scale;
//         const sx = Math.sin(st * Math.PI * 1.1) * 4.5 * scale + rand(-0.7, 0.7);
//         const sz = Math.cos(st * Math.PI) * 2 * scale;
//         list.push({ cx, cy, rx: sx, ry: sy, rz: sz, color: [110, 210, 155] });
//       } else {
//         const side = i % 2 === 0 ? -1 : 1;
//         const pair = (i % 4) < 2 ? 0 : 1;
//         const u = Math.random();
//         const v = (Math.random() - 0.5) * 2;
//         const leafLen = (32 - pair * 5) * scale;
//         const leafWidth = (11 - pair * 2) * scale * Math.sin(Math.pow(u, 0.7) * Math.PI);
//         const baseY = (44 + pair * 28) * scale;

//         const lx = side * (3 + u * leafLen);
//         const ly = baseY - u * 12 * scale + v * leafWidth * 0.65;
//         const lz = v * leafWidth * 0.55;

//         list.push({
//           cx,
//           cy,
//           rx: lx,
//           ry: ly,
//           rz: lz,
//           color: u > 0.7 ? [165, 235, 195] : [95, 195, 142]
//         });
//       }
//     }

//     return list;
//   }

//   function buildAllShapes() {
//     const count = getCount();
//     envelopeTargets = createEnvelopePoints();
//     nameTargets = createNamePoints();
//     roseTargets = createRoseTargets(count);
//     nameTargets.sort((a, b) => a.x - b.x);
//   }

//   function initParticles() {
//     const count = getCount();
//     buildAllShapes();

//     const palette = [
//       [255, 204, 228],
//       [245, 206, 152],
//       [255, 150, 198],
//       [255, 226, 212]
//     ];

//     particles = Array.from({ length: count }, (_, i) => {
//       const t = envelopeTargets[i % envelopeTargets.length] || { x: W / 2, y: H / 2, r: 245, g: 206, b: 152 };
//       const initCol = palette[i % palette.length];
//       const sx = W * 0.5 + rand(-W * 0.55, W * 0.55);
//       const sy = H * 0.5 + rand(-H * 0.55, H * 0.55);

//       return {
//         x: sx,
//         y: sy,
//         ox: sx,
//         oy: sy,
//         tx: t.x,
//         ty: t.y,
//         r: initCol[0],
//         g: initCol[1],
//         b: initCol[2],
//         tr: t.r,
//         tg: t.g,
//         tb: t.b,
//         size: rand(0.6, 1.2),
//         phase: rand(0, Math.PI * 2),
//         spawnDelay: rand(0, 0.45),
//         sparkle: Math.random(),
//         vortexAngle: rand(0, Math.PI * 2),
//         vortexRadius: rand(18, Math.min(W, H) * 0.24),
//         vortexSpeed: rand(5.5, 9.2),
//         vortexTilt: rand(-12, 12)
//       };
//     });

//     const heartCount = Math.min(16, Math.max(8, Math.round(W / 70)));
//     floatingHearts = Array.from({ length: heartCount }, () => ({
//       x: rand(0, W),
//       y: rand(0, H),
//       size: rand(4, 8),
//       speed: rand(11, 23),
//       sway: rand(12, 26),
//       phase: rand(0, Math.PI * 2),
//       alpha: rand(0.1, 0.28)
//     }));
//   }

//   function assignEnvelopeTargets(instant = false) {
//     if (!envelopeTargets.length) return;
//     for (let i = 0; i < particles.length; i++) {
//       const p = particles[i];
//       const t = envelopeTargets[i % envelopeTargets.length];
//       p.ox = p.x;
//       p.oy = p.y;
//       p.tx = t.x + rand(-0.25, 0.25);
//       p.ty = t.y + rand(-0.25, 0.25);
//       p.tr = t.r;
//       p.tg = t.g;
//       p.tb = t.b;
//       if (instant) {
//         p.x = p.tx;
//         p.y = p.ty;
//         p.r = p.tr;
//         p.g = p.tg;
//         p.b = p.tb;
//       }
//     }
//   }

//   function assignNameTargets() {
//     if (!nameTargets.length) return;
//     for (let i = 0; i < particles.length; i++) {
//       const p = particles[i];
//       const idx = Math.floor((i / particles.length) * nameTargets.length);
//       const t = nameTargets[idx] || nameTargets[i % nameTargets.length];
//       p.ox = p.x;
//       p.oy = p.y;
//       p.tx = t.x + rand(-0.35, 0.35);
//       p.ty = t.y + rand(-0.35, 0.35);
//       p.tr = t.r;
//       p.tg = t.g;
//       p.tb = t.b;
//       p.writeDelay = (idx / nameTargets.length) * 0.42;
//     }
//   }

//   function assignRoseTargets() {
//     for (let i = 0; i < particles.length; i++) {
//       const p = particles[i];
//       const rt = roseTargets[i % roseTargets.length];
//       p.ox = p.x;
//       p.oy = p.y;
//       p.roseNode = rt;
//       p.tr = rt.color[0];
//       p.tg = rt.color[1];
//       p.tb = rt.color[2];
//     }
//   }

//   function resize() {
//     W = window.innerWidth;
//     H = window.innerHeight;
//     DPR = Math.min(window.devicePixelRatio || 1, 2);
//     canvas.width = Math.floor(W * DPR);
//     canvas.height = Math.floor(H * DPR);
//     ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

//     const starCount = Math.min(115, Math.round((W * H) / 14500));
//     stars = Array.from({ length: starCount }, () => ({
//       x: rand(0, W),
//       y: rand(0, H),
//       r: rand(0.4, 1.15),
//       a: rand(0.14, 0.48),
//       p: rand(0, Math.PI * 2)
//     }));

//     if (!particles.length) {
//       initParticles();
//       stageStart = performance.now();
//     } else {
//       buildAllShapes();
//       if (stage === 'envelope' || stage === 'card' || stage === 'spawn') {
//         assignEnvelopeTargets(stage !== 'spawn');
//       } else if (stage === 'name') {
//         assignNameTargets();
//       } else if (stage === 'rose') {
//         assignRoseTargets();
//       }
//     }
//   }

//   function drawMiniHeart(x, y, s, alpha) {
//     ctx.save();
//     ctx.globalAlpha = alpha;
//     ctx.fillStyle = '#ff9ec9';
//     ctx.beginPath();
//     ctx.moveTo(x, y + s * 0.35);
//     ctx.bezierCurveTo(x - s * 0.9, y - s * 0.4, x - s * 0.45, y - s * 1.1, x, y - s * 0.42);
//     ctx.bezierCurveTo(x + s * 0.45, y - s * 1.1, x + s * 0.9, y - s * 0.4, x, y + s * 0.35);
//     ctx.fill();
//     ctx.restore();
//   }

//   function closeAllExtraPages() {
//     page1.classList.remove('open');
//     page2.classList.remove('open');
//   }

//   function showExtraPage(targetPage) {
//     closeAllExtraPages();
//     if (targetPage) {
//       targetPage.classList.add('open');
//     }
//   }

//   function openLetterCard() {
//     if (stage !== 'envelope') return;
//     if (!musicPlaying || !usingMp3) startMusic(true);
//     stage = 'card';
//     envelopeUi.classList.remove('visible');
//     cardModal.classList.add('open');
//   }

//   function continueAfterCard() {
//     if (stage !== 'card') return;
//     cardModal.classList.remove('open');
//     stage = 'vortex';
//     stageStart = performance.now();
//     finalShown = false;

//     for (let i = 0; i < particles.length; i++) {
//       const p = particles[i];
//       p.ox = p.x;
//       p.oy = p.y;
//       p.vortexAngle = Math.atan2(p.y - H * 0.45, p.x - W * 0.5) + rand(-0.6, 0.6);
//       p.vortexRadius = rand(20, Math.min(W, H) * 0.24);
//     }
//   }

//   function resetToEnvelope() {
//     cardModal.classList.remove('open');
//     closeAllExtraPages();
//     finalUi.classList.remove('visible');
//     envelopeUi.classList.remove('visible');
//     finalShown = false;

//     stage = 'spawn';
//     stageStart = performance.now();
//     for (let i = 0; i < particles.length; i++) {
//       const p = particles[i];
//       p.ox = W * 0.5 + rand(-W * 0.52, W * 0.52);
//       p.oy = H * 0.5 + rand(-H * 0.52, H * 0.52);
//       p.x = p.ox;
//       p.y = p.oy;
//       p.spawnDelay = rand(0, 0.45);
//     }
//     assignEnvelopeTargets(false);
//   }

//   function render(now) {
//     requestAnimationFrame(render);
//     const dt = Math.min((now - lastTime) / 1000 || 0.016, 0.05);
//     lastTime = now;

//     ctx.clearRect(0, 0, W, H);

//     ctx.fillStyle = '#ffe5f2';
//     for (let i = 0; i < stars.length; i++) {
//       const s = stars[i];
//       const alpha = s.a * (0.5 + 0.5 * Math.sin(now * 0.0014 + s.p));
//       ctx.globalAlpha = alpha;
//       ctx.beginPath();
//       ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
//       ctx.fill();
//     }
//     ctx.globalAlpha = 1;

//     for (let i = 0; i < floatingHearts.length; i++) {
//       const fh = floatingHearts[i];
//       fh.y -= fh.speed * dt;
//       if (fh.y < -20) {
//         fh.y = H + 20;
//         fh.x = rand(0, W);
//       }
//       const hx = fh.x + Math.sin(now * 0.0012 + fh.phase) * fh.sway;
//       drawMiniHeart(hx, fh.y, fh.size, fh.alpha);
//     }

//     const elapsed = (now - stageStart) / 1000;

//     if (stage === 'spawn' && elapsed >= 2.15) {
//       stage = 'envelope';
//       envelopeUi.classList.add('visible');
//     } else if (stage === 'vortex' && elapsed >= 2.05) {
//       stage = 'name';
//       stageStart = now;
//       assignNameTargets();
//     } else if (stage === 'name' && elapsed >= 3.2) {
//       stage = 'rose';
//       stageStart = now;
//       roseSpin = 0;
//       assignRoseTargets();
//     } else if (stage === 'rose' && elapsed >= 1.1 && !finalShown) {
//       finalShown = true;
//       finalUi.classList.add('visible');
//     }

//     if (stage === 'rose') {
//       roseSpin += dt * 0.7;
//     }

//     const cosSpin = Math.cos(roseSpin);
//     const sinSpin = Math.sin(roseSpin);

//     for (let i = 0; i < particles.length; i++) {
//       const p = particles[i];

//       p.r += (p.tr - p.r) * 0.09;
//       p.g += (p.tg - p.g) * 0.09;
//       p.b += (p.tb - p.b) * 0.09;

//       if (stage === 'spawn') {
//         const localT = clamp((elapsed - p.spawnDelay) / 1.5, 0, 1);
//         const e = easeOut(localT);
//         const drift = (1 - e) * 12;
//         p.x = p.ox + (p.tx - p.ox) * e + Math.sin(now * 0.004 + p.phase) * drift;
//         p.y = p.oy + (p.ty - p.oy) * e + Math.cos(now * 0.004 + p.phase) * drift;
//       } else if (stage === 'envelope' || stage === 'card') {
//         p.x += (p.tx - p.x) * 0.14 + Math.sin(now * 0.0022 + p.phase) * 0.03;
//         p.y += (p.ty - p.y) * 0.14 + Math.cos(now * 0.0022 + p.phase) * 0.03;
//       } else if (stage === 'vortex') {
//         const t = clamp(elapsed / 2.05, 0, 1);
//         const pull = easeInOut(Math.min(t * 1.4, 1));
//         p.vortexAngle += p.vortexSpeed * dt;

//         const rx = p.vortexRadius * (1.15 - 0.25 * Math.sin(t * Math.PI));
//         const ry = rx * 0.26;
//         const vx = W * 0.5 + Math.cos(p.vortexAngle) * rx;
//         const vy = H * 0.45 + Math.sin(p.vortexAngle) * ry + p.vortexTilt * (1 - pull * 0.4);

//         p.x = p.ox + (vx - p.ox) * pull;
//         p.y = p.oy + (vy - p.oy) * pull;

//         p.tr = 255;
//         p.tg = 115 + (i % 65);
//         p.tb = 180 + (i % 50);
//       } else if (stage === 'name') {
//         const localT = clamp((elapsed - (p.writeDelay || 0)) / 1.4, 0, 1);
//         const e = easeOut(localT);
//         const swirl = (1 - e) * 16;

//         p.x = p.ox + (p.tx - p.ox) * e + Math.cos(now * 0.006 + p.phase) * swirl;
//         p.y = p.oy + (p.ty - p.oy) * e + Math.sin(now * 0.006 + p.phase) * swirl;
//       } else if (stage === 'rose') {
//         const rn = p.roseNode;
//         const rotX = rn.rx * cosSpin - rn.rz * sinSpin;
//         const rotZ = rn.rx * sinSpin + rn.rz * cosSpin;
//         const persp = 1 + rotZ / 420;

//         const targetX = rn.cx + rotX * persp;
//         const targetY = rn.cy + rn.ry * persp;

//         const morphT = clamp(elapsed / 1.3, 0, 1);
//         const e = easeInOut(morphT);

//         if (morphT < 1) {
//           p.x = p.ox + (targetX - p.ox) * e;
//           p.y = p.oy + (targetY - p.oy) * e;
//         } else {
//           p.x += (targetX - p.x) * 0.2;
//           p.y += (targetY - p.y) * 0.2;
//         }
//       }

//       const twinkle = 0.78 + 0.22 * Math.sin(now * 0.0032 + p.phase);
//       const r = Math.round(p.r);
//       const g = Math.round(p.g);
//       const b = Math.round(p.b);
//       const sz = p.size * (p.sparkle > 0.92 ? 1.2 : 1);

//       ctx.globalAlpha = 0.78 + 0.2 * twinkle;
//       ctx.fillStyle = `rgb(${r},${g},${b})`;
//       ctx.beginPath();
//       ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
//       ctx.fill();
//     }

//     ctx.globalAlpha = 1;
//   }

//   musicBtn.addEventListener('click', toggleMusic);
//   openBtn.addEventListener('click', openLetterCard);
//   continueBtn.addEventListener('click', continueAfterCard);

//   nextPageBtn.addEventListener('click', () => showExtraPage(page1));
//   toPage2Btn.addEventListener('click', () => showExtraPage(page2));

//   backToPage1Btn.addEventListener('click', () => showExtraPage(page1));

//   backFromPage1Btn.addEventListener('click', closeAllExtraPages);
//   backRoseFromPage2Btn.addEventListener('click', closeAllExtraPages);

//   replayBtn.addEventListener('click', resetToEnvelope);
//   replayFromPage1Btn.addEventListener('click', resetToEnvelope);
//   replayFromPage2Btn.addEventListener('click', resetToEnvelope);

//   document.addEventListener('pointerdown', unlockMusicOnInteraction, { passive: true });
//   document.addEventListener('keydown', unlockMusicOnInteraction, { passive: true });

//   window.addEventListener('load', () => {
//     startMusic(true);
//   }, { once: true });

//   window.addEventListener('resize', () => {
//     clearTimeout(resizeTimer);
//     resizeTimer = setTimeout(resize, 120);
//   }, { passive: true });

//   if (document.fonts && document.fonts.ready) {
//     document.fonts.ready.then(() => {
//       resize();
//       requestAnimationFrame(render);
//     });
//   } else {
//     resize();
//     requestAnimationFrame(render);
//   }
// })();

// // (() => {
// //   const canvas = document.getElementById('scene');
// //   const ctx = canvas.getContext('2d', { alpha: true });
// //   const bgMusic = document.getElementById('bgMusic');
// //   const musicBtn = document.getElementById('musicBtn');
// //   const musicLabel = document.getElementById('musicLabel');
// //   const envelopeUi = document.getElementById('envelopeUi');
// //   const openBtn = document.getElementById('openBtn');
// //   const cardModal = document.getElementById('cardModal');
// //   const continueBtn = document.getElementById('continueBtn');
// //   const finalUi = document.getElementById('finalUi');
// //   const nextPageBtn = document.getElementById('nextPageBtn');
// //   const replayBtn = document.getElementById('replayBtn');

// //   const page1 = document.getElementById('page1');
// //   const page2 = document.getElementById('page2');
// //   const page3 = document.getElementById('page3');

// //   const toPage2Btn = document.getElementById('toPage2Btn');
// //   const toPage3Btn = document.getElementById('toPage3Btn');
// //   const backToPage1Btn = document.getElementById('backToPage1Btn');
// //   const backToPage2Btn = document.getElementById('backToPage2Btn');

// //   const backFromPage1Btn = document.getElementById('backFromPage1Btn');
// //   const backRoseFromPage2Btn = document.getElementById('backRoseFromPage2Btn');
// //   const backRoseFromPage3Btn = document.getElementById('backRoseFromPage3Btn');

// //   const replayFromPage1Btn = document.getElementById('replayFromPage1Btn');
// //   const replayFromPage3Btn = document.getElementById('replayFromPage3Btn');

// //   let W = 0, H = 0, DPR = 1;
// //   let particles = [];
// //   let stars = [];
// //   let floatingHearts = [];

// //   // Bosqichlar: 'spawn' | 'envelope' | 'card' | 'vortex' | 'name' | 'rose'
// //   let stage = 'spawn';
// //   let stageStart = 0;
// //   let lastTime = 0;
// //   let roseSpin = 0;
// //   let resizeTimer = 0;
// //   let finalShown = false;

// //   let envelopeTargets = [];
// //   let nameTargets = [];
// //   let roseTargets = [];

// //   // Musiqa tizimi: avval music.mp3 ni ijro etishga urinadi, bo'lmasa pianino akkordlariga o'tadi
// //   let audioCtx = null;
// //   let musicPlaying = false;
// //   let usingMp3 = false;
// //   let synthTimer = 0;
// //   let chordStep = 0;

// //   const chords = [
// //     [261.63, 329.63, 392.00, 493.88],
// //     [220.00, 261.63, 329.63, 392.00],
// //     [174.61, 220.00, 261.63, 349.23],
// //     [196.00, 246.94, 293.66, 392.00]
// //   ];

// //   function playSoftChord(freqs) {
// //     if (!audioCtx || !musicPlaying || usingMp3) return;
// //     const now = audioCtx.currentTime;
// //     freqs.forEach((f, idx) => {
// //       const osc = audioCtx.createOscillator();
// //       const gain = audioCtx.createGain();
// //       const filter = audioCtx.createBiquadFilter();

// //       osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
// //       osc.frequency.setValueAtTime(f, now + idx * 0.08);

// //       filter.type = 'lowpass';
// //       filter.frequency.setValueAtTime(920, now);

// //       gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
// //       gain.gain.exponentialRampToValueAtTime(0.022, now + idx * 0.08 + 0.45);
// //       gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);

// //       osc.connect(filter);
// //       filter.connect(gain);
// //       gain.connect(audioCtx.destination);

// //       osc.start(now + idx * 0.08);
// //       osc.stop(now + 3.7);
// //     });
// //   }

// //   function startSynthFallback() {
// //     usingMp3 = false;
// //     if (!audioCtx) {
// //       const AudioContext = window.AudioContext || window.webkitAudioContext;
// //       if (!AudioContext) return;
// //       audioCtx = new AudioContext();
// //     }
// //     if (audioCtx.state === 'suspended') {
// //       audioCtx.resume();
// //     }
// //     clearInterval(synthTimer);
// //     playSoftChord(chords[chordStep % chords.length]);
// //     chordStep++;
// //     synthTimer = setInterval(() => {
// //       if (musicPlaying && !usingMp3) {
// //         playSoftChord(chords[chordStep % chords.length]);
// //         chordStep++;
// //       }
// //     }, 3200);
// //   }

// //   function startMusic(forceMp3Retry = false) {
// //     if (!forceMp3Retry && musicPlaying && (usingMp3 || (audioCtx && audioCtx.state === 'running'))) {
// //       return;
// //     }

// //     musicPlaying = true;
// //     musicBtn.classList.add('playing');
// //     musicLabel.textContent = 'Musiqa: Yoniq';

// //     if (bgMusic) {
// //       bgMusic.volume = 0.7;
// //       const playPromise = bgMusic.play();
// //       if (playPromise && typeof playPromise.then === 'function') {
// //         playPromise
// //           .then(() => {
// //             usingMp3 = true;
// //             clearInterval(synthTimer);
// //             musicLabel.textContent = 'Musiqa: Yoniq';
// //           })
// //           .catch(() => {
// //             if (!usingMp3) {
// //               startSynthFallback();
// //             }
// //           });
// //         return;
// //       }
// //     }
// //     startSynthFallback();
// //   }

// //   function stopMusic() {
// //     musicPlaying = false;
// //     usingMp3 = false;
// //     musicBtn.classList.remove('playing');
// //     musicLabel.textContent = 'Musiqa: O‘chiq';
// //     clearInterval(synthTimer);
// //     if (bgMusic && !bgMusic.paused) {
// //       bgMusic.pause();
// //     }
// //   }

// //   function toggleMusic() {
// //     if (musicPlaying) stopMusic();
// //     else startMusic(true);
// //   }

// //   function unlockMusicOnInteraction() {
// //     if (musicPlaying && usingMp3 && bgMusic && !bgMusic.paused) return;
// //     startMusic(true);
// //   }

// //   const rand = (a, b) => a + Math.random() * (b - a);
// //   const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// //   const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
// //   const easeOut = t => 1 - Math.pow(1 - t, 3);

// //   function getCount() {
// //     const area = W * H;
// //     if (area < 260000) return 1550;
// //     if (area < 550000) return 2050;
// //     if (area < 1100000) return 2450;
// //     return 2800;
// //   }

// //   function sampleCanvas(drawFn, step = 2) {
// //     const off = document.createElement('canvas');
// //     off.width = Math.max(1, Math.floor(W));
// //     off.height = Math.max(1, Math.floor(H));
// //     const c = off.getContext('2d');
// //     drawFn(c, off.width, off.height);

// //     const img = c.getImageData(0, 0, off.width, off.height).data;
// //     const pts = [];
// //     for (let y = 0; y < off.height; y += step) {
// //       const row = y * off.width * 4;
// //       for (let x = 0; x < off.width; x += step) {
// //         const idx = row + x * 4;
// //         if (img[idx + 3] > 95) {
// //           pts.push({
// //             x,
// //             y,
// //             r: img[idx],
// //             g: img[idx + 1],
// //             b: img[idx + 2]
// //           });
// //         }
// //       }
// //     }
// //     return pts;
// //   }

// //   function createEnvelopePoints() {
// //     const cx = W * 0.5;
// //     const cy = H * 0.43;
// //     const minSide = Math.min(W, H);
// //     const scale = clamp(minSide / 520, 0.62, 1.15);
// //     const w = clamp(284 * scale, 190, 336);
// //     const h = w * 0.64;
// //     const left = cx - w / 2;
// //     const top = cy - h / 2;
// //     const rad = 11 * scale;

// //     return sampleCanvas(c => {
// //       c.lineCap = 'round';
// //       c.lineJoin = 'round';

// //       c.strokeStyle = 'rgb(248, 212, 158)';
// //       c.lineWidth = 1.65;
// //       c.beginPath();
// //       c.moveTo(left + rad, top);
// //       c.lineTo(left + w - rad, top);
// //       c.quadraticCurveTo(left + w, top, left + w, top + rad);
// //       c.lineTo(left + w, top + h - rad);
// //       c.quadraticCurveTo(left + w, top + h, left + w - rad, top + h);
// //       c.lineTo(left + rad, top + h);
// //       c.quadraticCurveTo(left, top + h, left, top + h - rad);
// //       c.lineTo(left, top + rad);
// //       c.quadraticCurveTo(left, top, left + rad, top);
// //       c.closePath();
// //       c.stroke();

// //       c.strokeStyle = 'rgb(255, 192, 224)';
// //       c.lineWidth = 1.5;
// //       c.beginPath();
// //       c.moveTo(left + 3, top + 2);
// //       c.lineTo(cx, cy + h * 0.08);
// //       c.lineTo(left + w - 3, top + 2);
// //       c.stroke();

// //       c.strokeStyle = 'rgb(236, 186, 134)';
// //       c.lineWidth = 1.35;
// //       c.beginPath();
// //       c.moveTo(left + 4, top + h - 3);
// //       c.lineTo(cx - w * 0.14, cy + h * 0.01);
// //       c.moveTo(left + w - 4, top + h - 3);
// //       c.lineTo(cx + w * 0.14, cy + h * 0.01);
// //       c.stroke();

// //       const hs = clamp(12 * scale, 9, 15);
// //       const hy = cy - h * 0.01;
// //       c.save();
// //       c.translate(cx, hy);
// //       c.fillStyle = 'rgb(255, 108, 178)';
// //       c.beginPath();
// //       c.moveTo(0, hs * 0.38);
// //       c.bezierCurveTo(-hs * 0.92, -hs * 0.42, -hs * 0.46, -hs * 1.15, 0, -hs * 0.46);
// //       c.bezierCurveTo(hs * 0.46, -hs * 1.15, hs * 0.92, -hs * 0.42, 0, hs * 0.38);
// //       c.fill();
// //       c.restore();

// //       c.fillStyle = 'rgb(255, 228, 212)';
// //       c.font = `600 ${Math.round(clamp(15 * scale, 11, 19))}px "Manrope", sans-serif`;
// //       c.textAlign = 'center';
// //       c.textBaseline = 'middle';
// //       c.fillText('FOR YOU', cx, cy + h * 0.31);
// //     }, 2);
// //   }

// //   function createNamePoints() {
// //     const cx = W * 0.5;
// //     const cy = H * 0.46;
// //     const fontSize = Math.round(clamp(Math.min(W * 0.21, H * 0.24), 56, 170));

// //     return sampleCanvas(c => {
// //       c.textAlign = 'center';
// //       c.textBaseline = 'middle';
// //       c.font = `400 ${fontSize}px "Great Vibes", cursive`;

// //       const grad = c.createLinearGradient(cx - fontSize * 1.5, cy, cx + fontSize * 1.5, cy);
// //       grad.addColorStop(0, 'rgb(255, 122, 184)');
// //       grad.addColorStop(0.5, 'rgb(255, 226, 240)');
// //       grad.addColorStop(1, 'rgb(255, 155, 205)');

// //       c.fillStyle = grad;
// //       c.fillText('Oydina', cx, cy);
// //     }, 2);
// //   }

// //   function createRoseTargets(count) {
// //     const cx = W * 0.5;
// //     const cy = H * (H < 640 ? 0.31 : 0.34);
// //     const scale = clamp(Math.min(W / 660, H / 640), 0.56, 1.15);
// //     const list = [];

// //     const headCount = Math.floor(count * 0.8);
// //     const stemCount = count - headCount;

// //     const coreCount = Math.floor(headCount * 0.24);
// //     for (let i = 0; i < coreCount; i++) {
// //       const t = i / coreCount;
// //       const turns = t * Math.PI * 12;
// //       const r = (2 + t * 16) * scale;
// //       const profile = Math.sin(t * Math.PI * 0.85);
// //       const rx = Math.cos(turns) * r * (0.55 + 0.45 * profile);
// //       const rz = Math.sin(turns) * r * (0.55 + 0.45 * profile);
// //       const ry = (-36 + t * 34) * scale;

// //       list.push({
// //         cx,
// //         cy,
// //         rx,
// //         ry,
// //         rz,
// //         color: [255, Math.round(145 + (1 - t) * 85), Math.round(195 + (1 - t) * 50)]
// //       });
// //     }

// //     const petalPoints = headCount - coreCount;
// //     const layers = 5;
// //     for (let i = 0; i < petalPoints; i++) {
// //       const layerIdx = i % layers;
// //       const lp = layerIdx / (layers - 1);
// //       const petalsInLayer = 5 + layerIdx * 2;
// //       const slot = Math.floor((i / petalPoints) * petalsInLayer * layers) % petalsInLayer;
// //       const baseAngle = (slot / petalsInLayer) * Math.PI * 2 + layerIdx * 0.62;

// //       const u = Math.random();
// //       const v = (Math.random() - 0.5) * 2;

// //       const baseRadius = (8 + lp * 12) * scale;
// //       const expandRadius = (14 + lp * 32) * scale * Math.sin(u * Math.PI * 0.68);
// //       const topCurl = Math.pow(u, 2.6) * (6 + lp * 11) * scale;
// //       const rDist = baseRadius + expandRadius + topCurl;

// //       const petalHeight = (36 + (1 - lp) * 10) * scale;
// //       const yBottom = (8 + lp * 5) * scale;
// //       const ry = yBottom - u * petalHeight + Math.abs(v) * 6 * scale + Math.pow(u, 3) * (4 + lp * 6) * scale;

// //       const angularHalfWidth = (0.48 - lp * 0.06) * Math.sin(Math.pow(u, 0.55) * Math.PI);
// //       const ang = baseAngle + v * angularHalfWidth;

// //       const rx = Math.cos(ang) * rDist;
// //       const rz = Math.sin(ang) * rDist;

// //       const isEdge = u > 0.78 || Math.abs(v) > 0.82;
// //       const color = isEdge
// //         ? [255, Math.round(195 + lp * 42), Math.round(224 + lp * 26)]
// //         : [255, Math.round(62 + (1 - lp) * 70 + u * 48), Math.round(138 + (1 - lp) * 52 + u * 36)];

// //       list.push({ cx, cy, rx, ry, rz, color });
// //     }

// //     for (let i = 0; i < stemCount; i++) {
// //       const ratio = i / stemCount;
// //       if (ratio < 0.14) {
// //         const sIdx = i % 5;
// //         const sAng = (sIdx / 5) * Math.PI * 2 + 0.25;
// //         const u = Math.random();
// //         const rad = (6 + u * 20) * scale;
// //         const rx = Math.cos(sAng) * rad;
// //         const rz = Math.sin(sAng) * rad;
// //         const ry = (11 + u * 9) * scale;
// //         list.push({ cx, cy, rx, ry, rz, color: [130, 215, 165] });
// //       } else if (ratio < 0.58) {
// //         const st = (ratio - 0.14) / 0.44;
// //         const sy = (12 + st * 104) * scale;
// //         const sx = Math.sin(st * Math.PI * 1.1) * 4.5 * scale + rand(-0.7, 0.7);
// //         const sz = Math.cos(st * Math.PI) * 2 * scale;
// //         list.push({ cx, cy, rx: sx, ry: sy, rz: sz, color: [110, 210, 155] });
// //       } else {
// //         const side = i % 2 === 0 ? -1 : 1;
// //         const pair = (i % 4) < 2 ? 0 : 1;
// //         const u = Math.random();
// //         const v = (Math.random() - 0.5) * 2;
// //         const leafLen = (32 - pair * 5) * scale;
// //         const leafWidth = (11 - pair * 2) * scale * Math.sin(Math.pow(u, 0.7) * Math.PI);
// //         const baseY = (44 + pair * 28) * scale;

// //         const lx = side * (3 + u * leafLen);
// //         const ly = baseY - u * 12 * scale + v * leafWidth * 0.65;
// //         const lz = v * leafWidth * 0.55;

// //         list.push({
// //           cx,
// //           cy,
// //           rx: lx,
// //           ry: ly,
// //           rz: lz,
// //           color: u > 0.7 ? [165, 235, 195] : [95, 195, 142]
// //         });
// //       }
// //     }

// //     return list;
// //   }

// //   function buildAllShapes() {
// //     const count = getCount();
// //     envelopeTargets = createEnvelopePoints();
// //     nameTargets = createNamePoints();
// //     roseTargets = createRoseTargets(count);
// //     nameTargets.sort((a, b) => a.x - b.x);
// //   }

// //   function initParticles() {
// //     const count = getCount();
// //     buildAllShapes();

// //     const palette = [
// //       [255, 204, 228],
// //       [245, 206, 152],
// //       [255, 150, 198],
// //       [255, 226, 212]
// //     ];

// //     particles = Array.from({ length: count }, (_, i) => {
// //       const t = envelopeTargets[i % envelopeTargets.length] || { x: W / 2, y: H / 2, r: 245, g: 206, b: 152 };
// //       const initCol = palette[i % palette.length];
// //       const sx = W * 0.5 + rand(-W * 0.55, W * 0.55);
// //       const sy = H * 0.5 + rand(-H * 0.55, H * 0.55);

// //       return {
// //         x: sx,
// //         y: sy,
// //         ox: sx,
// //         oy: sy,
// //         tx: t.x,
// //         ty: t.y,
// //         r: initCol[0],
// //         g: initCol[1],
// //         b: initCol[2],
// //         tr: t.r,
// //         tg: t.g,
// //         tb: t.b,
// //         size: rand(0.6, 1.2),
// //         phase: rand(0, Math.PI * 2),
// //         spawnDelay: rand(0, 0.45),
// //         sparkle: Math.random(),
// //         vortexAngle: rand(0, Math.PI * 2),
// //         vortexRadius: rand(18, Math.min(W, H) * 0.24),
// //         vortexSpeed: rand(5.5, 9.2),
// //         vortexTilt: rand(-12, 12)
// //       };
// //     });

// //     const heartCount = Math.min(16, Math.max(8, Math.round(W / 70)));
// //     floatingHearts = Array.from({ length: heartCount }, () => ({
// //       x: rand(0, W),
// //       y: rand(0, H),
// //       size: rand(4, 8),
// //       speed: rand(11, 23),
// //       sway: rand(12, 26),
// //       phase: rand(0, Math.PI * 2),
// //       alpha: rand(0.1, 0.28)
// //     }));
// //   }

// //   function assignEnvelopeTargets(instant = false) {
// //     if (!envelopeTargets.length) return;
// //     for (let i = 0; i < particles.length; i++) {
// //       const p = particles[i];
// //       const t = envelopeTargets[i % envelopeTargets.length];
// //       p.ox = p.x;
// //       p.oy = p.y;
// //       p.tx = t.x + rand(-0.25, 0.25);
// //       p.ty = t.y + rand(-0.25, 0.25);
// //       p.tr = t.r;
// //       p.tg = t.g;
// //       p.tb = t.b;
// //       if (instant) {
// //         p.x = p.tx;
// //         p.y = p.ty;
// //         p.r = p.tr;
// //         p.g = p.tg;
// //         p.b = p.tb;
// //       }
// //     }
// //   }

// //   function assignNameTargets() {
// //     if (!nameTargets.length) return;
// //     for (let i = 0; i < particles.length; i++) {
// //       const p = particles[i];
// //       const idx = Math.floor((i / particles.length) * nameTargets.length);
// //       const t = nameTargets[idx] || nameTargets[i % nameTargets.length];
// //       p.ox = p.x;
// //       p.oy = p.y;
// //       p.tx = t.x + rand(-0.35, 0.35);
// //       p.ty = t.y + rand(-0.35, 0.35);
// //       p.tr = t.r;
// //       p.tg = t.g;
// //       p.tb = t.b;
// //       p.writeDelay = (idx / nameTargets.length) * 0.42;
// //     }
// //   }

// //   function assignRoseTargets() {
// //     for (let i = 0; i < particles.length; i++) {
// //       const p = particles[i];
// //       const rt = roseTargets[i % roseTargets.length];
// //       p.ox = p.x;
// //       p.oy = p.y;
// //       p.roseNode = rt;
// //       p.tr = rt.color[0];
// //       p.tg = rt.color[1];
// //       p.tb = rt.color[2];
// //     }
// //   }

// //   function resize() {
// //     W = window.innerWidth;
// //     H = window.innerHeight;
// //     DPR = Math.min(window.devicePixelRatio || 1, 2);
// //     canvas.width = Math.floor(W * DPR);
// //     canvas.height = Math.floor(H * DPR);
// //     ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

// //     const starCount = Math.min(115, Math.round((W * H) / 14500));
// //     stars = Array.from({ length: starCount }, () => ({
// //       x: rand(0, W),
// //       y: rand(0, H),
// //       r: rand(0.4, 1.15),
// //       a: rand(0.14, 0.48),
// //       p: rand(0, Math.PI * 2)
// //     }));

// //     if (!particles.length) {
// //       initParticles();
// //       stageStart = performance.now();
// //     } else {
// //       buildAllShapes();
// //       if (stage === 'envelope' || stage === 'card' || stage === 'spawn') {
// //         assignEnvelopeTargets(stage !== 'spawn');
// //       } else if (stage === 'name') {
// //         assignNameTargets();
// //       } else if (stage === 'rose') {
// //         assignRoseTargets();
// //       }
// //     }
// //   }

// //   function drawMiniHeart(x, y, s, alpha) {
// //     ctx.save();
// //     ctx.globalAlpha = alpha;
// //     ctx.fillStyle = '#ff9ec9';
// //     ctx.beginPath();
// //     ctx.moveTo(x, y + s * 0.35);
// //     ctx.bezierCurveTo(x - s * 0.9, y - s * 0.4, x - s * 0.45, y - s * 1.1, x, y - s * 0.42);
// //     ctx.bezierCurveTo(x + s * 0.45, y - s * 1.1, x + s * 0.9, y - s * 0.4, x, y + s * 0.35);
// //     ctx.fill();
// //     ctx.restore();
// //   }

// //   function closeAllExtraPages() {
// //     page1.classList.remove('open');
// //     page2.classList.remove('open');
// //     page3.classList.remove('open');
// //   }

// //   function showExtraPage(targetPage) {
// //     closeAllExtraPages();
// //     if (targetPage) {
// //       targetPage.classList.add('open');
// //     }
// //   }

// //   function openLetterCard() {
// //     if (stage !== 'envelope') return;
// //     if (!musicPlaying || !usingMp3) startMusic(true);
// //     stage = 'card';
// //     envelopeUi.classList.remove('visible');
// //     cardModal.classList.add('open');
// //   }

// //   function continueAfterCard() {
// //     if (stage !== 'card') return;
// //     cardModal.classList.remove('open');
// //     stage = 'vortex';
// //     stageStart = performance.now();
// //     finalShown = false;

// //     for (let i = 0; i < particles.length; i++) {
// //       const p = particles[i];
// //       p.ox = p.x;
// //       p.oy = p.y;
// //       p.vortexAngle = Math.atan2(p.y - H * 0.45, p.x - W * 0.5) + rand(-0.6, 0.6);
// //       p.vortexRadius = rand(20, Math.min(W, H) * 0.24);
// //     }
// //   }

// //   function resetToEnvelope() {
// //     cardModal.classList.remove('open');
// //     closeAllExtraPages();
// //     finalUi.classList.remove('visible');
// //     envelopeUi.classList.remove('visible');
// //     finalShown = false;

// //     stage = 'spawn';
// //     stageStart = performance.now();
// //     for (let i = 0; i < particles.length; i++) {
// //       const p = particles[i];
// //       p.ox = W * 0.5 + rand(-W * 0.52, W * 0.52);
// //       p.oy = H * 0.5 + rand(-H * 0.52, H * 0.52);
// //       p.x = p.ox;
// //       p.y = p.oy;
// //       p.spawnDelay = rand(0, 0.45);
// //     }
// //     assignEnvelopeTargets(false);
// //   }

// //   function render(now) {
// //     requestAnimationFrame(render);
// //     const dt = Math.min((now - lastTime) / 1000 || 0.016, 0.05);
// //     lastTime = now;

// //     ctx.clearRect(0, 0, W, H);

// //     ctx.fillStyle = '#ffe5f2';
// //     for (let i = 0; i < stars.length; i++) {
// //       const s = stars[i];
// //       const alpha = s.a * (0.5 + 0.5 * Math.sin(now * 0.0014 + s.p));
// //       ctx.globalAlpha = alpha;
// //       ctx.beginPath();
// //       ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
// //       ctx.fill();
// //     }
// //     ctx.globalAlpha = 1;

// //     for (let i = 0; i < floatingHearts.length; i++) {
// //       const fh = floatingHearts[i];
// //       fh.y -= fh.speed * dt;
// //       if (fh.y < -20) {
// //         fh.y = H + 20;
// //         fh.x = rand(0, W);
// //       }
// //       const hx = fh.x + Math.sin(now * 0.0012 + fh.phase) * fh.sway;
// //       drawMiniHeart(hx, fh.y, fh.size, fh.alpha);
// //     }

// //     const elapsed = (now - stageStart) / 1000;

// //     if (stage === 'spawn' && elapsed >= 2.15) {
// //       stage = 'envelope';
// //       envelopeUi.classList.add('visible');
// //     } else if (stage === 'vortex' && elapsed >= 2.05) {
// //       stage = 'name';
// //       stageStart = now;
// //       assignNameTargets();
// //     } else if (stage === 'name' && elapsed >= 3.2) {
// //       stage = 'rose';
// //       stageStart = now;
// //       roseSpin = 0;
// //       assignRoseTargets();
// //     } else if (stage === 'rose' && elapsed >= 1.1 && !finalShown) {
// //       finalShown = true;
// //       finalUi.classList.add('visible');
// //     }

// //     if (stage === 'rose') {
// //       roseSpin += dt * 0.7;
// //     }

// //     const cosSpin = Math.cos(roseSpin);
// //     const sinSpin = Math.sin(roseSpin);

// //     for (let i = 0; i < particles.length; i++) {
// //       const p = particles[i];

// //       p.r += (p.tr - p.r) * 0.09;
// //       p.g += (p.tg - p.g) * 0.09;
// //       p.b += (p.tb - p.b) * 0.09;

// //       if (stage === 'spawn') {
// //         const localT = clamp((elapsed - p.spawnDelay) / 1.5, 0, 1);
// //         const e = easeOut(localT);
// //         const drift = (1 - e) * 12;
// //         p.x = p.ox + (p.tx - p.ox) * e + Math.sin(now * 0.004 + p.phase) * drift;
// //         p.y = p.oy + (p.ty - p.oy) * e + Math.cos(now * 0.004 + p.phase) * drift;
// //       } else if (stage === 'envelope' || stage === 'card') {
// //         p.x += (p.tx - p.x) * 0.14 + Math.sin(now * 0.0022 + p.phase) * 0.03;
// //         p.y += (p.ty - p.y) * 0.14 + Math.cos(now * 0.0022 + p.phase) * 0.03;
// //       } else if (stage === 'vortex') {
// //         const t = clamp(elapsed / 2.05, 0, 1);
// //         const pull = easeInOut(Math.min(t * 1.4, 1));
// //         p.vortexAngle += p.vortexSpeed * dt;

// //         const rx = p.vortexRadius * (1.15 - 0.25 * Math.sin(t * Math.PI));
// //         const ry = rx * 0.26;
// //         const vx = W * 0.5 + Math.cos(p.vortexAngle) * rx;
// //         const vy = H * 0.45 + Math.sin(p.vortexAngle) * ry + p.vortexTilt * (1 - pull * 0.4);

// //         p.x = p.ox + (vx - p.ox) * pull;
// //         p.y = p.oy + (vy - p.oy) * pull;

// //         p.tr = 255;
// //         p.tg = 115 + (i % 65);
// //         p.tb = 180 + (i % 50);
// //       } else if (stage === 'name') {
// //         const localT = clamp((elapsed - (p.writeDelay || 0)) / 1.4, 0, 1);
// //         const e = easeOut(localT);
// //         const swirl = (1 - e) * 16;

// //         p.x = p.ox + (p.tx - p.ox) * e + Math.cos(now * 0.006 + p.phase) * swirl;
// //         p.y = p.oy + (p.ty - p.oy) * e + Math.sin(now * 0.006 + p.phase) * swirl;
// //       } else if (stage === 'rose') {
// //         const rn = p.roseNode;
// //         const rotX = rn.rx * cosSpin - rn.rz * sinSpin;
// //         const rotZ = rn.rx * sinSpin + rn.rz * cosSpin;
// //         const persp = 1 + rotZ / 420;

// //         const targetX = rn.cx + rotX * persp;
// //         const targetY = rn.cy + rn.ry * persp;

// //         const morphT = clamp(elapsed / 1.3, 0, 1);
// //         const e = easeInOut(morphT);

// //         if (morphT < 1) {
// //           p.x = p.ox + (targetX - p.ox) * e;
// //           p.y = p.oy + (targetY - p.oy) * e;
// //         } else {
// //           p.x += (targetX - p.x) * 0.2;
// //           p.y += (targetY - p.y) * 0.2;
// //         }
// //       }

// //       const twinkle = 0.78 + 0.22 * Math.sin(now * 0.0032 + p.phase);
// //       const r = Math.round(p.r);
// //       const g = Math.round(p.g);
// //       const b = Math.round(p.b);
// //       const sz = p.size * (p.sparkle > 0.92 ? 1.2 : 1);

// //       ctx.globalAlpha = 0.78 + 0.2 * twinkle;
// //       ctx.fillStyle = `rgb(${r},${g},${b})`;
// //       ctx.beginPath();
// //       ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
// //       ctx.fill();
// //     }

// //     ctx.globalAlpha = 1;
// //   }

// //   musicBtn.addEventListener('click', toggleMusic);
// //   openBtn.addEventListener('click', openLetterCard);
// //   continueBtn.addEventListener('click', continueAfterCard);

// //   nextPageBtn.addEventListener('click', () => showExtraPage(page1));
// //   toPage2Btn.addEventListener('click', () => showExtraPage(page2));
// //   toPage3Btn.addEventListener('click', () => showExtraPage(page3));

// //   backToPage1Btn.addEventListener('click', () => showExtraPage(page1));
// //   backToPage2Btn.addEventListener('click', () => showExtraPage(page2));

// //   backFromPage1Btn.addEventListener('click', closeAllExtraPages);
// //   backRoseFromPage2Btn.addEventListener('click', closeAllExtraPages);
// //   backRoseFromPage3Btn.addEventListener('click', closeAllExtraPages);

// //   replayBtn.addEventListener('click', resetToEnvelope);
// //   replayFromPage1Btn.addEventListener('click', resetToEnvelope);
// //   replayFromPage3Btn.addEventListener('click', resetToEnvelope);

// //   document.addEventListener('pointerdown', unlockMusicOnInteraction, { passive: true });
// //   document.addEventListener('keydown', unlockMusicOnInteraction, { passive: true });

// //   window.addEventListener('load', () => {
// //     startMusic(true);
// //   }, { once: true });

// //   window.addEventListener('resize', () => {
// //     clearTimeout(resizeTimer);
// //     resizeTimer = setTimeout(resize, 120);
// //   }, { passive: true });

// //   if (document.fonts && document.fonts.ready) {
// //     document.fonts.ready.then(() => {
// //       resize();
// //       requestAnimationFrame(render);
// //     });
// //   } else {
// //     resize();
// //     requestAnimationFrame(render);
// //   }
// // })();

// // // (() => {
// // //   const canvas = document.getElementById('scene');
// // //   const ctx = canvas.getContext('2d', { alpha: true });
// // //   const bgMusic = document.getElementById('bgMusic');
// // //   const musicBtn = document.getElementById('musicBtn');
// // //   const musicLabel = document.getElementById('musicLabel');
// // //   const envelopeUi = document.getElementById('envelopeUi');
// // //   const openBtn = document.getElementById('openBtn');
// // //   const cardModal = document.getElementById('cardModal');
// // //   const continueBtn = document.getElementById('continueBtn');
// // //   const finalUi = document.getElementById('finalUi');
// // //   const nextPageBtn = document.getElementById('nextPageBtn');
// // //   const replayBtn = document.getElementById('replayBtn');
// // //   const lovePage = document.getElementById('lovePage');
// // //   const backRoseBtn = document.getElementById('backRoseBtn');
// // //   const replayFromLoveBtn = document.getElementById('replayFromLoveBtn');

// // //   let W = 0, H = 0, DPR = 1;
// // //   let particles = [];
// // //   let stars = [];
// // //   let floatingHearts = [];

// // //   // Bosqichlar: 'spawn' | 'envelope' | 'card' | 'vortex' | 'name' | 'rose'
// // //   let stage = 'spawn';
// // //   let stageStart = 0;
// // //   let lastTime = 0;
// // //   let roseSpin = 0;
// // //   let resizeTimer = 0;
// // //   let finalShown = false;

// // //   let envelopeTargets = [];
// // //   let nameTargets = [];
// // //   let roseTargets = [];

// // //   // Musiqa tizimi: avval music.mp3 ni ijro etishga urinadi, bo'lmasa pianino akkordlariga o'tadi
// // //   let audioCtx = null;
// // //   let musicPlaying = false;
// // //   let usingMp3 = false;
// // //   let synthTimer = 0;
// // //   let chordStep = 0;

// // //   const chords = [
// // //     [261.63, 329.63, 392.00, 493.88],
// // //     [220.00, 261.63, 329.63, 392.00],
// // //     [174.61, 220.00, 261.63, 349.23],
// // //     [196.00, 246.94, 293.66, 392.00]
// // //   ];

// // //   function playSoftChord(freqs) {
// // //     if (!audioCtx || !musicPlaying || usingMp3) return;
// // //     const now = audioCtx.currentTime;
// // //     freqs.forEach((f, idx) => {
// // //       const osc = audioCtx.createOscillator();
// // //       const gain = audioCtx.createGain();
// // //       const filter = audioCtx.createBiquadFilter();

// // //       osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
// // //       osc.frequency.setValueAtTime(f, now + idx * 0.08);

// // //       filter.type = 'lowpass';
// // //       filter.frequency.setValueAtTime(920, now);

// // //       gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
// // //       gain.gain.exponentialRampToValueAtTime(0.022, now + idx * 0.08 + 0.45);
// // //       gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);

// // //       osc.connect(filter);
// // //       filter.connect(gain);
// // //       gain.connect(audioCtx.destination);

// // //       osc.start(now + idx * 0.08);
// // //       osc.stop(now + 3.7);
// // //     });
// // //   }

// // //   function startSynthFallback() {
// // //     usingMp3 = false;
// // //     if (!audioCtx) {
// // //       const AudioContext = window.AudioContext || window.webkitAudioContext;
// // //       if (!AudioContext) return;
// // //       audioCtx = new AudioContext();
// // //     }
// // //     if (audioCtx.state === 'suspended') {
// // //       audioCtx.resume();
// // //     }
// // //     clearInterval(synthTimer);
// // //     playSoftChord(chords[chordStep % chords.length]);
// // //     chordStep++;
// // //     synthTimer = setInterval(() => {
// // //       if (musicPlaying && !usingMp3) {
// // //         playSoftChord(chords[chordStep % chords.length]);
// // //         chordStep++;
// // //       }
// // //     }, 3200);
// // //   }

// // //   function startMusic(forceMp3Retry = false) {
// // //     if (!forceMp3Retry && musicPlaying && (usingMp3 || (audioCtx && audioCtx.state === 'running'))) {
// // //       return;
// // //     }

// // //     musicPlaying = true;
// // //     musicBtn.classList.add('playing');
// // //     musicLabel.textContent = 'Musiqa: Yoniq';

// // //     if (bgMusic) {
// // //       bgMusic.volume = 0.7;
// // //       const playPromise = bgMusic.play();
// // //       if (playPromise && typeof playPromise.then === 'function') {
// // //         playPromise
// // //           .then(() => {
// // //             usingMp3 = true;
// // //             clearInterval(synthTimer);
// // //             musicLabel.textContent = 'Musiqa: Yoniq';
// // //           })
// // //           .catch(() => {
// // //             if (!usingMp3) {
// // //               startSynthFallback();
// // //             }
// // //           });
// // //         return;
// // //       }
// // //     }
// // //     startSynthFallback();
// // //   }

// // //   function stopMusic() {
// // //     musicPlaying = false;
// // //     usingMp3 = false;
// // //     musicBtn.classList.remove('playing');
// // //     musicLabel.textContent = 'Musiqa: O‘chiq';
// // //     clearInterval(synthTimer);
// // //     if (bgMusic && !bgMusic.paused) {
// // //       bgMusic.pause();
// // //     }
// // //   }

// // //   function toggleMusic() {
// // //     if (musicPlaying) stopMusic();
// // //     else startMusic(true);
// // //   }

// // //   function unlockMusicOnInteraction() {
// // //     if (musicPlaying && usingMp3 && bgMusic && !bgMusic.paused) return;
// // //     startMusic(true);
// // //   }

// // //   const rand = (a, b) => a + Math.random() * (b - a);
// // //   const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// // //   const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
// // //   const easeOut = t => 1 - Math.pow(1 - t, 3);

// // //   function getCount() {
// // //     const area = W * H;
// // //     if (area < 260000) return 1550;
// // //     if (area < 550000) return 2050;
// // //     if (area < 1100000) return 2450;
// // //     return 2800;
// // //   }

// // //   function sampleCanvas(drawFn, step = 2) {
// // //     const off = document.createElement('canvas');
// // //     off.width = Math.max(1, Math.floor(W));
// // //     off.height = Math.max(1, Math.floor(H));
// // //     const c = off.getContext('2d');
// // //     drawFn(c, off.width, off.height);

// // //     const img = c.getImageData(0, 0, off.width, off.height).data;
// // //     const pts = [];
// // //     for (let y = 0; y < off.height; y += step) {
// // //       const row = y * off.width * 4;
// // //       for (let x = 0; x < off.width; x += step) {
// // //         const idx = row + x * 4;
// // //         if (img[idx + 3] > 95) {
// // //           pts.push({
// // //             x,
// // //             y,
// // //             r: img[idx],
// // //             g: img[idx + 1],
// // //             b: img[idx + 2]
// // //           });
// // //         }
// // //       }
// // //     }
// // //     return pts;
// // //   }

// // //   function createEnvelopePoints() {
// // //     const cx = W * 0.5;
// // //     const cy = H * 0.43;
// // //     const minSide = Math.min(W, H);
// // //     const scale = clamp(minSide / 520, 0.62, 1.15);
// // //     const w = clamp(284 * scale, 190, 336);
// // //     const h = w * 0.64;
// // //     const left = cx - w / 2;
// // //     const top = cy - h / 2;
// // //     const rad = 11 * scale;

// // //     return sampleCanvas(c => {
// // //       c.lineCap = 'round';
// // //       c.lineJoin = 'round';

// // //       c.strokeStyle = 'rgb(248, 212, 158)';
// // //       c.lineWidth = 1.65;
// // //       c.beginPath();
// // //       c.moveTo(left + rad, top);
// // //       c.lineTo(left + w - rad, top);
// // //       c.quadraticCurveTo(left + w, top, left + w, top + rad);
// // //       c.lineTo(left + w, top + h - rad);
// // //       c.quadraticCurveTo(left + w, top + h, left + w - rad, top + h);
// // //       c.lineTo(left + rad, top + h);
// // //       c.quadraticCurveTo(left, top + h, left, top + h - rad);
// // //       c.lineTo(left, top + rad);
// // //       c.quadraticCurveTo(left, top, left + rad, top);
// // //       c.closePath();
// // //       c.stroke();

// // //       c.strokeStyle = 'rgb(255, 192, 224)';
// // //       c.lineWidth = 1.5;
// // //       c.beginPath();
// // //       c.moveTo(left + 3, top + 2);
// // //       c.lineTo(cx, cy + h * 0.08);
// // //       c.lineTo(left + w - 3, top + 2);
// // //       c.stroke();

// // //       c.strokeStyle = 'rgb(236, 186, 134)';
// // //       c.lineWidth = 1.35;
// // //       c.beginPath();
// // //       c.moveTo(left + 4, top + h - 3);
// // //       c.lineTo(cx - w * 0.14, cy + h * 0.01);
// // //       c.moveTo(left + w - 4, top + h - 3);
// // //       c.lineTo(cx + w * 0.14, cy + h * 0.01);
// // //       c.stroke();

// // //       const hs = clamp(12 * scale, 9, 15);
// // //       const hy = cy - h * 0.01;
// // //       c.save();
// // //       c.translate(cx, hy);
// // //       c.fillStyle = 'rgb(255, 108, 178)';
// // //       c.beginPath();
// // //       c.moveTo(0, hs * 0.38);
// // //       c.bezierCurveTo(-hs * 0.92, -hs * 0.42, -hs * 0.46, -hs * 1.15, 0, -hs * 0.46);
// // //       c.bezierCurveTo(hs * 0.46, -hs * 1.15, hs * 0.92, -hs * 0.42, 0, hs * 0.38);
// // //       c.fill();
// // //       c.restore();

// // //       c.fillStyle = 'rgb(255, 228, 212)';
// // //       c.font = `600 ${Math.round(clamp(15 * scale, 11, 19))}px "Manrope", sans-serif`;
// // //       c.textAlign = 'center';
// // //       c.textBaseline = 'middle';
// // //       c.fillText('FOR YOU', cx, cy + h * 0.31);
// // //     }, 2);
// // //   }

// // //   function createNamePoints() {
// // //     const cx = W * 0.5;
// // //     const cy = H * 0.46;
// // //     const fontSize = Math.round(clamp(Math.min(W * 0.21, H * 0.24), 56, 170));

// // //     return sampleCanvas(c => {
// // //       c.textAlign = 'center';
// // //       c.textBaseline = 'middle';
// // //       c.font = `400 ${fontSize}px "Great Vibes", cursive`;

// // //       const grad = c.createLinearGradient(cx - fontSize * 1.5, cy, cx + fontSize * 1.5, cy);
// // //       grad.addColorStop(0, 'rgb(255, 122, 184)');
// // //       grad.addColorStop(0.5, 'rgb(255, 226, 240)');
// // //       grad.addColorStop(1, 'rgb(255, 155, 205)');

// // //       c.fillStyle = grad;
// // //       c.fillText('Oydina', cx, cy);
// // //     }, 2);
// // //   }

// // //   function createRoseTargets(count) {
// // //     const cx = W * 0.5;
// // //     const cy = H * (H < 640 ? 0.31 : 0.34);
// // //     const scale = clamp(Math.min(W / 660, H / 640), 0.56, 1.15);
// // //     const list = [];

// // //     const headCount = Math.floor(count * 0.8);
// // //     const stemCount = count - headCount;

// // //     const coreCount = Math.floor(headCount * 0.24);
// // //     for (let i = 0; i < coreCount; i++) {
// // //       const t = i / coreCount;
// // //       const turns = t * Math.PI * 12;
// // //       const r = (2 + t * 16) * scale;
// // //       const profile = Math.sin(t * Math.PI * 0.85);
// // //       const rx = Math.cos(turns) * r * (0.55 + 0.45 * profile);
// // //       const rz = Math.sin(turns) * r * (0.55 + 0.45 * profile);
// // //       const ry = (-36 + t * 34) * scale;

// // //       list.push({
// // //         cx,
// // //         cy,
// // //         rx,
// // //         ry,
// // //         rz,
// // //         color: [255, Math.round(145 + (1 - t) * 85), Math.round(195 + (1 - t) * 50)]
// // //       });
// // //     }

// // //     const petalPoints = headCount - coreCount;
// // //     const layers = 5;
// // //     for (let i = 0; i < petalPoints; i++) {
// // //       const layerIdx = i % layers;
// // //       const lp = layerIdx / (layers - 1);
// // //       const petalsInLayer = 5 + layerIdx * 2;
// // //       const slot = Math.floor((i / petalPoints) * petalsInLayer * layers) % petalsInLayer;
// // //       const baseAngle = (slot / petalsInLayer) * Math.PI * 2 + layerIdx * 0.62;

// // //       const u = Math.random();
// // //       const v = (Math.random() - 0.5) * 2;

// // //       const baseRadius = (8 + lp * 12) * scale;
// // //       const expandRadius = (14 + lp * 32) * scale * Math.sin(u * Math.PI * 0.68);
// // //       const topCurl = Math.pow(u, 2.6) * (6 + lp * 11) * scale;
// // //       const rDist = baseRadius + expandRadius + topCurl;

// // //       const petalHeight = (36 + (1 - lp) * 10) * scale;
// // //       const yBottom = (8 + lp * 5) * scale;
// // //       const ry = yBottom - u * petalHeight + Math.abs(v) * 6 * scale + Math.pow(u, 3) * (4 + lp * 6) * scale;

// // //       const angularHalfWidth = (0.48 - lp * 0.06) * Math.sin(Math.pow(u, 0.55) * Math.PI);
// // //       const ang = baseAngle + v * angularHalfWidth;

// // //       const rx = Math.cos(ang) * rDist;
// // //       const rz = Math.sin(ang) * rDist;

// // //       const isEdge = u > 0.78 || Math.abs(v) > 0.82;
// // //       const color = isEdge
// // //         ? [255, Math.round(195 + lp * 42), Math.round(224 + lp * 26)]
// // //         : [255, Math.round(62 + (1 - lp) * 70 + u * 48), Math.round(138 + (1 - lp) * 52 + u * 36)];

// // //       list.push({ cx, cy, rx, ry, rz, color });
// // //     }

// // //     for (let i = 0; i < stemCount; i++) {
// // //       const ratio = i / stemCount;
// // //       if (ratio < 0.14) {
// // //         const sIdx = i % 5;
// // //         const sAng = (sIdx / 5) * Math.PI * 2 + 0.25;
// // //         const u = Math.random();
// // //         const rad = (6 + u * 20) * scale;
// // //         const rx = Math.cos(sAng) * rad;
// // //         const rz = Math.sin(sAng) * rad;
// // //         const ry = (11 + u * 9) * scale;
// // //         list.push({ cx, cy, rx, ry, rz, color: [130, 215, 165] });
// // //       } else if (ratio < 0.58) {
// // //         const st = (ratio - 0.14) / 0.44;
// // //         const sy = (12 + st * 104) * scale;
// // //         const sx = Math.sin(st * Math.PI * 1.1) * 4.5 * scale + rand(-0.7, 0.7);
// // //         const sz = Math.cos(st * Math.PI) * 2 * scale;
// // //         list.push({ cx, cy, rx: sx, ry: sy, rz: sz, color: [110, 210, 155] });
// // //       } else {
// // //         const side = i % 2 === 0 ? -1 : 1;
// // //         const pair = (i % 4) < 2 ? 0 : 1;
// // //         const u = Math.random();
// // //         const v = (Math.random() - 0.5) * 2;
// // //         const leafLen = (32 - pair * 5) * scale;
// // //         const leafWidth = (11 - pair * 2) * scale * Math.sin(Math.pow(u, 0.7) * Math.PI);
// // //         const baseY = (44 + pair * 28) * scale;

// // //         const lx = side * (3 + u * leafLen);
// // //         const ly = baseY - u * 12 * scale + v * leafWidth * 0.65;
// // //         const lz = v * leafWidth * 0.55;

// // //         list.push({
// // //           cx,
// // //           cy,
// // //           rx: lx,
// // //           ry: ly,
// // //           rz: lz,
// // //           color: u > 0.7 ? [165, 235, 195] : [95, 195, 142]
// // //         });
// // //       }
// // //     }

// // //     return list;
// // //   }

// // //   function buildAllShapes() {
// // //     const count = getCount();
// // //     envelopeTargets = createEnvelopePoints();
// // //     nameTargets = createNamePoints();
// // //     roseTargets = createRoseTargets(count);
// // //     nameTargets.sort((a, b) => a.x - b.x);
// // //   }

// // //   function initParticles() {
// // //     const count = getCount();
// // //     buildAllShapes();

// // //     const palette = [
// // //       [255, 204, 228],
// // //       [245, 206, 152],
// // //       [255, 150, 198],
// // //       [255, 226, 212]
// // //     ];

// // //     particles = Array.from({ length: count }, (_, i) => {
// // //       const t = envelopeTargets[i % envelopeTargets.length] || { x: W / 2, y: H / 2, r: 245, g: 206, b: 152 };
// // //       const initCol = palette[i % palette.length];
// // //       const sx = W * 0.5 + rand(-W * 0.55, W * 0.55);
// // //       const sy = H * 0.5 + rand(-H * 0.55, H * 0.55);

// // //       return {
// // //         x: sx,
// // //         y: sy,
// // //         ox: sx,
// // //         oy: sy,
// // //         tx: t.x,
// // //         ty: t.y,
// // //         r: initCol[0],
// // //         g: initCol[1],
// // //         b: initCol[2],
// // //         tr: t.r,
// // //         tg: t.g,
// // //         tb: t.b,
// // //         size: rand(0.6, 1.2),
// // //         phase: rand(0, Math.PI * 2),
// // //         spawnDelay: rand(0, 0.45),
// // //         sparkle: Math.random(),
// // //         vortexAngle: rand(0, Math.PI * 2),
// // //         vortexRadius: rand(18, Math.min(W, H) * 0.24),
// // //         vortexSpeed: rand(5.5, 9.2),
// // //         vortexTilt: rand(-12, 12)
// // //       };
// // //     });

// // //     const heartCount = Math.min(16, Math.max(8, Math.round(W / 70)));
// // //     floatingHearts = Array.from({ length: heartCount }, () => ({
// // //       x: rand(0, W),
// // //       y: rand(0, H),
// // //       size: rand(4, 8),
// // //       speed: rand(11, 23),
// // //       sway: rand(12, 26),
// // //       phase: rand(0, Math.PI * 2),
// // //       alpha: rand(0.1, 0.28)
// // //     }));
// // //   }

// // //   function assignEnvelopeTargets(instant = false) {
// // //     if (!envelopeTargets.length) return;
// // //     for (let i = 0; i < particles.length; i++) {
// // //       const p = particles[i];
// // //       const t = envelopeTargets[i % envelopeTargets.length];
// // //       p.ox = p.x;
// // //       p.oy = p.y;
// // //       p.tx = t.x + rand(-0.25, 0.25);
// // //       p.ty = t.y + rand(-0.25, 0.25);
// // //       p.tr = t.r;
// // //       p.tg = t.g;
// // //       p.tb = t.b;
// // //       if (instant) {
// // //         p.x = p.tx;
// // //         p.y = p.ty;
// // //         p.r = p.tr;
// // //         p.g = p.tg;
// // //         p.b = p.tb;
// // //       }
// // //     }
// // //   }

// // //   function assignNameTargets() {
// // //     if (!nameTargets.length) return;
// // //     for (let i = 0; i < particles.length; i++) {
// // //       const p = particles[i];
// // //       const idx = Math.floor((i / particles.length) * nameTargets.length);
// // //       const t = nameTargets[idx] || nameTargets[i % nameTargets.length];
// // //       p.ox = p.x;
// // //       p.oy = p.y;
// // //       p.tx = t.x + rand(-0.35, 0.35);
// // //       p.ty = t.y + rand(-0.35, 0.35);
// // //       p.tr = t.r;
// // //       p.tg = t.g;
// // //       p.tb = t.b;
// // //       p.writeDelay = (idx / nameTargets.length) * 0.42;
// // //     }
// // //   }

// // //   function assignRoseTargets() {
// // //     for (let i = 0; i < particles.length; i++) {
// // //       const p = particles[i];
// // //       const rt = roseTargets[i % roseTargets.length];
// // //       p.ox = p.x;
// // //       p.oy = p.y;
// // //       p.roseNode = rt;
// // //       p.tr = rt.color[0];
// // //       p.tg = rt.color[1];
// // //       p.tb = rt.color[2];
// // //     }
// // //   }

// // //   function resize() {
// // //     W = window.innerWidth;
// // //     H = window.innerHeight;
// // //     DPR = Math.min(window.devicePixelRatio || 1, 2);
// // //     canvas.width = Math.floor(W * DPR);
// // //     canvas.height = Math.floor(H * DPR);
// // //     ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

// // //     const starCount = Math.min(115, Math.round((W * H) / 14500));
// // //     stars = Array.from({ length: starCount }, () => ({
// // //       x: rand(0, W),
// // //       y: rand(0, H),
// // //       r: rand(0.4, 1.15),
// // //       a: rand(0.14, 0.48),
// // //       p: rand(0, Math.PI * 2)
// // //     }));

// // //     if (!particles.length) {
// // //       initParticles();
// // //       stageStart = performance.now();
// // //     } else {
// // //       buildAllShapes();
// // //       if (stage === 'envelope' || stage === 'card' || stage === 'spawn') {
// // //         assignEnvelopeTargets(stage !== 'spawn');
// // //       } else if (stage === 'name') {
// // //         assignNameTargets();
// // //       } else if (stage === 'rose') {
// // //         assignRoseTargets();
// // //       }
// // //     }
// // //   }

// // //   function drawMiniHeart(x, y, s, alpha) {
// // //     ctx.save();
// // //     ctx.globalAlpha = alpha;
// // //     ctx.fillStyle = '#ff9ec9';
// // //     ctx.beginPath();
// // //     ctx.moveTo(x, y + s * 0.35);
// // //     ctx.bezierCurveTo(x - s * 0.9, y - s * 0.4, x - s * 0.45, y - s * 1.1, x, y - s * 0.42);
// // //     ctx.bezierCurveTo(x + s * 0.45, y - s * 1.1, x + s * 0.9, y - s * 0.4, x, y + s * 0.35);
// // //     ctx.fill();
// // //     ctx.restore();
// // //   }

// // //   function openLetterCard() {
// // //     if (stage !== 'envelope') return;
// // //     if (!musicPlaying || !usingMp3) startMusic(true);
// // //     stage = 'card';
// // //     envelopeUi.classList.remove('visible');
// // //     cardModal.classList.add('open');
// // //   }

// // //   function continueAfterCard() {
// // //     if (stage !== 'card') return;
// // //     cardModal.classList.remove('open');
// // //     stage = 'vortex';
// // //     stageStart = performance.now();
// // //     finalShown = false;

// // //     for (let i = 0; i < particles.length; i++) {
// // //       const p = particles[i];
// // //       p.ox = p.x;
// // //       p.oy = p.y;
// // //       p.vortexAngle = Math.atan2(p.y - H * 0.45, p.x - W * 0.5) + rand(-0.6, 0.6);
// // //       p.vortexRadius = rand(20, Math.min(W, H) * 0.24);
// // //     }
// // //   }

// // //   function openLovePage() {
// // //     lovePage.classList.add('open');
// // //   }

// // //   function closeLovePage() {
// // //     lovePage.classList.remove('open');
// // //   }

// // //   function resetToEnvelope() {
// // //     cardModal.classList.remove('open');
// // //     lovePage.classList.remove('open');
// // //     finalUi.classList.remove('visible');
// // //     envelopeUi.classList.remove('visible');
// // //     finalShown = false;

// // //     stage = 'spawn';
// // //     stageStart = performance.now();
// // //     for (let i = 0; i < particles.length; i++) {
// // //       const p = particles[i];
// // //       p.ox = W * 0.5 + rand(-W * 0.52, W * 0.52);
// // //       p.oy = H * 0.5 + rand(-H * 0.52, H * 0.52);
// // //       p.x = p.ox;
// // //       p.y = p.oy;
// // //       p.spawnDelay = rand(0, 0.45);
// // //     }
// // //     assignEnvelopeTargets(false);
// // //   }

// // //   function render(now) {
// // //     requestAnimationFrame(render);
// // //     const dt = Math.min((now - lastTime) / 1000 || 0.016, 0.05);
// // //     lastTime = now;

// // //     ctx.clearRect(0, 0, W, H);

// // //     ctx.fillStyle = '#ffe5f2';
// // //     for (let i = 0; i < stars.length; i++) {
// // //       const s = stars[i];
// // //       const alpha = s.a * (0.5 + 0.5 * Math.sin(now * 0.0014 + s.p));
// // //       ctx.globalAlpha = alpha;
// // //       ctx.beginPath();
// // //       ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
// // //       ctx.fill();
// // //     }
// // //     ctx.globalAlpha = 1;

// // //     for (let i = 0; i < floatingHearts.length; i++) {
// // //       const fh = floatingHearts[i];
// // //       fh.y -= fh.speed * dt;
// // //       if (fh.y < -20) {
// // //         fh.y = H + 20;
// // //         fh.x = rand(0, W);
// // //       }
// // //       const hx = fh.x + Math.sin(now * 0.0012 + fh.phase) * fh.sway;
// // //       drawMiniHeart(hx, fh.y, fh.size, fh.alpha);
// // //     }

// // //     const elapsed = (now - stageStart) / 1000;

// // //     if (stage === 'spawn' && elapsed >= 2.15) {
// // //       stage = 'envelope';
// // //       envelopeUi.classList.add('visible');
// // //     } else if (stage === 'vortex' && elapsed >= 2.05) {
// // //       stage = 'name';
// // //       stageStart = now;
// // //       assignNameTargets();
// // //     } else if (stage === 'name' && elapsed >= 3.2) {
// // //       stage = 'rose';
// // //       stageStart = now;
// // //       roseSpin = 0;
// // //       assignRoseTargets();
// // //     } else if (stage === 'rose' && elapsed >= 1.1 && !finalShown) {
// // //       finalShown = true;
// // //       finalUi.classList.add('visible');
// // //     }

// // //     if (stage === 'rose') {
// // //       roseSpin += dt * 0.7;
// // //     }

// // //     const cosSpin = Math.cos(roseSpin);
// // //     const sinSpin = Math.sin(roseSpin);

// // //     for (let i = 0; i < particles.length; i++) {
// // //       const p = particles[i];

// // //       p.r += (p.tr - p.r) * 0.09;
// // //       p.g += (p.tg - p.g) * 0.09;
// // //       p.b += (p.tb - p.b) * 0.09;

// // //       if (stage === 'spawn') {
// // //         const localT = clamp((elapsed - p.spawnDelay) / 1.5, 0, 1);
// // //         const e = easeOut(localT);
// // //         const drift = (1 - e) * 12;
// // //         p.x = p.ox + (p.tx - p.ox) * e + Math.sin(now * 0.004 + p.phase) * drift;
// // //         p.y = p.oy + (p.ty - p.oy) * e + Math.cos(now * 0.004 + p.phase) * drift;
// // //       } else if (stage === 'envelope' || stage === 'card') {
// // //         p.x += (p.tx - p.x) * 0.14 + Math.sin(now * 0.0022 + p.phase) * 0.03;
// // //         p.y += (p.ty - p.y) * 0.14 + Math.cos(now * 0.0022 + p.phase) * 0.03;
// // //       } else if (stage === 'vortex') {
// // //         const t = clamp(elapsed / 2.05, 0, 1);
// // //         const pull = easeInOut(Math.min(t * 1.4, 1));
// // //         p.vortexAngle += p.vortexSpeed * dt;

// // //         const rx = p.vortexRadius * (1.15 - 0.25 * Math.sin(t * Math.PI));
// // //         const ry = rx * 0.26;
// // //         const vx = W * 0.5 + Math.cos(p.vortexAngle) * rx;
// // //         const vy = H * 0.45 + Math.sin(p.vortexAngle) * ry + p.vortexTilt * (1 - pull * 0.4);

// // //         p.x = p.ox + (vx - p.ox) * pull;
// // //         p.y = p.oy + (vy - p.oy) * pull;

// // //         p.tr = 255;
// // //         p.tg = 115 + (i % 65);
// // //         p.tb = 180 + (i % 50);
// // //       } else if (stage === 'name') {
// // //         const localT = clamp((elapsed - (p.writeDelay || 0)) / 1.4, 0, 1);
// // //         const e = easeOut(localT);
// // //         const swirl = (1 - e) * 16;

// // //         p.x = p.ox + (p.tx - p.ox) * e + Math.cos(now * 0.006 + p.phase) * swirl;
// // //         p.y = p.oy + (p.ty - p.oy) * e + Math.sin(now * 0.006 + p.phase) * swirl;
// // //       } else if (stage === 'rose') {
// // //         const rn = p.roseNode;
// // //         const rotX = rn.rx * cosSpin - rn.rz * sinSpin;
// // //         const rotZ = rn.rx * sinSpin + rn.rz * cosSpin;
// // //         const persp = 1 + rotZ / 420;

// // //         const targetX = rn.cx + rotX * persp;
// // //         const targetY = rn.cy + rn.ry * persp;

// // //         const morphT = clamp(elapsed / 1.3, 0, 1);
// // //         const e = easeInOut(morphT);

// // //         if (morphT < 1) {
// // //           p.x = p.ox + (targetX - p.ox) * e;
// // //           p.y = p.oy + (targetY - p.oy) * e;
// // //         } else {
// // //           p.x += (targetX - p.x) * 0.2;
// // //           p.y += (targetY - p.y) * 0.2;
// // //         }
// // //       }

// // //       const twinkle = 0.78 + 0.22 * Math.sin(now * 0.0032 + p.phase);
// // //       const r = Math.round(p.r);
// // //       const g = Math.round(p.g);
// // //       const b = Math.round(p.b);
// // //       const sz = p.size * (p.sparkle > 0.92 ? 1.2 : 1);

// // //       ctx.globalAlpha = 0.78 + 0.2 * twinkle;
// // //       ctx.fillStyle = `rgb(${r},${g},${b})`;
// // //       ctx.beginPath();
// // //       ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
// // //       ctx.fill();
// // //     }

// // //     ctx.globalAlpha = 1;
// // //   }

// // //   musicBtn.addEventListener('click', toggleMusic);
// // //   openBtn.addEventListener('click', openLetterCard);
// // //   continueBtn.addEventListener('click', continueAfterCard);
// // //   nextPageBtn.addEventListener('click', openLovePage);
// // //   backRoseBtn.addEventListener('click', closeLovePage);
// // //   replayBtn.addEventListener('click', resetToEnvelope);
// // //   replayFromLoveBtn.addEventListener('click', resetToEnvelope);

// // //   document.addEventListener('pointerdown', unlockMusicOnInteraction, { passive: true });
// // //   document.addEventListener('keydown', unlockMusicOnInteraction, { passive: true });

// // //   window.addEventListener('load', () => {
// // //     startMusic(true);
// // //   }, { once: true });

// // //   window.addEventListener('resize', () => {
// // //     clearTimeout(resizeTimer);
// // //     resizeTimer = setTimeout(resize, 120);
// // //   }, { passive: true });

// // //   if (document.fonts && document.fonts.ready) {
// // //     document.fonts.ready.then(() => {
// // //       resize();
// // //       requestAnimationFrame(render);
// // //     });
// // //   } else {
// // //     resize();
// // //     requestAnimationFrame(render);
// // //   }
// // // })();