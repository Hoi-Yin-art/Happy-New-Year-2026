// Happy New Year 2026 - 即時香港時間切換
let currentTZ = 'Asia/Hong_Kong'; // 香港 / 本地 / UTC
let is24H = true;
let liveOn = true;

const timeEl = document.getElementById('time');
const dateEl = document.getElementById('date');
const tzInfoEl = document.getElementById('tzInfo');
const clockLabel = document.getElementById('clockLabel');
const liveToggle = document.getElementById('liveToggle');
const formatBtn = document.getElementById('formatBtn');
const segBtns = document.querySelectorAll('.seg-btn');

const weekHK = ['星期日','星期一','星期二','星期三','星期四','星期五','星期六'];

// 取得某時區的當前時間 parts
function getParts(now, tz) {
  const opt = { timeZone: tz === 'local' ? undefined : tz, hour12: false };
  // 用 Intl 取得時區時間
  const fmt = new Intl.DateTimeFormat('en-GB', {
    ...opt,
    year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric',
    weekday: 'short'
  });
  const parts = Object.fromEntries(fmt.formatToParts(now).map(p => [p.type, p.value]));
  return parts;
}

function updateClock() {
  const now = new Date();

  let tz = currentTZ;
  let label = '🕗 香港即時時間';
  let tzText = 'Asia/Hong_Kong (UTC+8)';

  if (tz === 'local') { label = '📍 本地即時時間'; tzText = '本地時區：' + Intl.DateTimeFormat().resolvedOptions().timeZone; }
  if (tz === 'UTC') { label = '🌍 UTC 標準時間'; tzText = 'UTC (+00:00)'; }

  clockLabel.textContent = label;
  tzInfoEl.textContent = tzText;

  const p = getParts(now, tz);
  let h = parseInt(p.hour, 10);
  // en-GB hour 可能 24，修正
  if (h === 24) h = 0;

  let timeStr;
  if (is24H) {
    timeStr = `${String(h).padStart(2,'0')}:${p.minute}:${p.second}`;
  } else {
    const suffix = h >= 12 ? ' PM' : ' AM';
    let h12 = h % 12; if (h12 === 0) h12 = 12;
    timeStr = `${String(h12).padStart(2,'0')}:${p.minute}:${p.second}${suffix}`;
  }
  timeEl.textContent = timeStr;

  // 日期：用香港星期顯示，月份日期用該時區數字
  const hkDate = new Date(now.toLocaleString('en-US', { timeZone: tz === 'local' ? undefined : tz }));
  // 為咗準確星期，用 parts 推算：直接用 now 在該時區的 weekday index
  const weekdayIdx = new Date(now.toLocaleString('en-US', { timeZone: tz === 'local' ? undefined : tz })).getDay();
  dateEl.textContent = `${p.year}年${p.month}月${p.day}日 ${weekHK[weekdayIdx] || ''}`;

  updateCountdown(now);
}

function updateCountdown(now) {
  // 倒數目標：下一個元旦 00:00 香港時間
  // 用香港年份判斷
  const hkYear = parseInt(new Intl.DateTimeFormat('en', { timeZone: 'Asia/Hong_Kong', year: 'numeric' }).format(now), 10);
  let targetYear = hkYear + 1;
  // 香港時間 target
  const target = new Date(`${targetYear}-01-01T00:00:00+08:00`).getTime();
  let diff = target - now.getTime();

  const title = document.getElementById('countTitle');
  if (diff <= 0) {
    title.textContent = `🎉 ${targetYear} 年到啦！新年快樂！`;
    setNum(0,0,0,0);
    document.getElementById('wish').textContent = 'Happy New Year! 心想事成，萬事如意！🎊';
    return;
  }
  title.textContent = `距離 ${targetYear} 年元旦還有（香港時間）`;
  const d = Math.floor(diff / 86400000);
  const h = Math.floor(diff / 3600000) % 24;
  const m = Math.floor(diff / 60000) % 60;
  const s = Math.floor(diff / 1000) % 60;
  setNum(d,h,m,s);
}

function setNum(d,h,m,s){
  document.getElementById('d').textContent = String(d).padStart(2,'0');
  document.getElementById('h').textContent = String(h).padStart(2,'0');
  document.getElementById('m').textContent = String(m).padStart(2,'0');
  document.getElementById('s').textContent = String(s).padStart(2,'0');
}

// --- 事件：切換時區 ---
segBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    segBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentTZ = btn.dataset.tz;
    if (liveOn) updateClock();
  });
});

formatBtn.addEventListener('click', () => {
  is24H = !is24H;
  formatBtn.textContent = `切換 12 / 24 小時制：${is24H ? '24H' : '12H'}`;
  if (liveOn) updateClock();
});

liveToggle.addEventListener('change', () => {
  liveOn = liveToggle.checked;
  if (liveOn) startTimer();
  else stopTimer();
});

let timer = null;
function startTimer(){
  stopTimer();
  updateClock();
  timer = setInterval(updateClock, 1000);
}
function stopTimer(){ if (timer) clearInterval(timer); }
startTimer();

// --- 煙花 Canvas ---
const canvas = document.getElementById('fireworks');
const ctx = canvas.getContext('2d');
let particles = [];

function resize(){ canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener('resize', resize); resize();

function boom(x, y) {
  const colors = ['#ffd700','#ff4b2b','#ff2d55','#7affff','#b6ff00','#ff9ff3','#ffffff'];
  const n = 60 + Math.random()*60;
  for (let i=0;i<n;i++){
    const a = Math.random()*Math.PI*2;
    const sp = 2 + Math.random()*5;
    particles.push({
      x, y,
      vx: Math.cos(a)*sp, vy: Math.sin(a)*sp,
      life: 60 + Math.random()*40,
      color: colors[Math.floor(Math.random()*colors.length)],
      size: 2 + Math.random()*2
    });
  }
}

function loop(){
  ctx.fillStyle = 'rgba(5,3,16,0.18)';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  particles = particles.filter(p => p.life > 0);
  particles.forEach(p => {
    p.x += p.vx; p.y += p.vy;
    p.vy += 0.05; p.vx *= 0.99;
    p.life--;
    ctx.globalAlpha = Math.max(p.life/100, 0);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  requestAnimationFrame(loop);
}
loop();

// 自動煙花
setInterval(() => {
  if (document.hidden) return;
  boom(Math.random()*canvas.width, Math.random()*canvas.height*0.5);
}, 900);

document.getElementById('boomBtn').addEventListener('click', () => {
  for (let i=0;i<5;i++){
    setTimeout(()=> boom(Math.random()*canvas.width, Math.random()*canvas.height*0.6), i*150);
  }
});
