{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[rnd(0, a.length - 1)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ico = k => `<svg aria-hidden="true"><use href="#i-${k}"/></svg>`;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// ===== Tiến độ: lưu trong trình duyệt, giữ lại khi trang được cập nhật =====
const KEY = 'on-mmt-1';
const blank = () => ({ done: {}, quiz: {}, rub: {}, text: {}, drill: 0 });
let P = blank();
try { P = { ...P, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const hot = window.claude?.hot;
if (hot?.data?.done) P = { ...blank(), ...hot.data };
hot?.snapshot?.(() => P);
function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch {} }
function mark(k) { if (!P.done[k]) { P.done[k] = 1; save(); drawTodo(); } }

const quizRight = c => QUIZ.filter(q => q.c === c && P.quiz[q.id]).length;
const essDone = c => ESSAY.filter(e => e.c === c && (P.rub[e.id] || []).length >= 4).length;
const quizTask = c => { const n = QUIZ.filter(q => q.c === c).length, m = Math.ceil(n * .75); return [`Đúng ${m} trên ${n} câu trắc nghiệm`, 'quiz-' + c, () => quizRight(c) >= m]; };
const TASKS = {
  1: [['Xem hết đường đi qua 7 tầng', 'enc', () => P.done.enc], ['Xem TCP và UDP khi mất gói', 'tcp', () => P.done.tcp && P.done.udp], ['Xếp đúng 12 giao thức', 'sort', () => P.done.sort],
    quizTask(1), ['Tự chấm đạt 1 câu tự luận', 'essay-1', () => essDone(1) >= 1]],
  2: [['Xem toàn cảnh mở một trang web', 'svc', () => P.done.web], ['Xem DHCP, DNS, HTTP, FTP', 'svc', () => ['dhcp', 'dns', 'http', 'ftp'].every(k => P.done[k])], ['Xem hai máy khác mạng liên lạc', 'svc', () => P.done.arp2],
    quizTask(2), ['Tự chấm đạt 1 câu tự luận', 'essay-2', () => essDone(2) >= 1]],
  3: [['Đọc Router, Router Wifi, Access Point', 'devx', () => ['router', 'rwifi', 'ap'].every(k => P.done['dx-' + k])], ['Gửi thử qua hub và switch', 'dev', () => P.done.hub && P.done.switch], ['Gửi thử qua router và firewall', 'dev', () => P.done.router && P.done.fire],
    quizTask(3), ['Tự chấm đạt 1 câu tự luận', 'essay-3', () => essDone(3) >= 1]],
  4: [['Thử kéo prefix và bật tắt bit', 'bits', () => P.done.bits], ['So sánh phân lớp với CIDR', 'cidr', () => P.done.cidr], ['Thử 3 đề cũ ở phần chia được hay không', 'vlsm', () => PRESETS.filter((_, i) => P.done['vl' + i]).length >= 3],
    ['Giải đúng 10 bài luyện tính', 'drill', () => P.drill >= 10], quizTask(4), ['Tự chấm đạt 2 câu tự luận', 'essay-4', () => essDone(4) >= 2]],
};
const INFO = {
  1: ['Mô hình OSI và TCP/IP', 'Bảy tầng, bốn lớp, TCP và UDP. Kiến thức chương 3.'],
  2: ['Dịch vụ mạng', 'HTTP, FTP, DNS, DHCP, thư điện tử, proxy và VPN.'],
  3: ['Thiết bị mạng', 'Từng thiết bị là gì, hoạt động ra sao. Router có mặt trong cả 5 đề cũ.'],
  4: ['Chia mạng con', 'Khoảng 5–6 điểm. Lớp IP, CIDR, soi từng bit, chia đều, chia theo số máy, và trả lời được câu "có chia được không".'],
};
const count = c => TASKS[c].filter(t => t[2]()).length;
function drawTodo() {
  document.querySelectorAll('[data-todo]').forEach(el => {
    el.innerHTML = TASKS[el.dataset.todo].map(([t, go, f]) => `<button data-go="${go}" class="${f() ? 'on' : ''}"><i></i><span>${t}</span></button>`).join('');
    el.querySelectorAll('.on span').forEach(s => s.insertAdjacentHTML('beforeend', ' (đã xong)'));
  });
  $('rows').innerHTML = [1, 2, 3, 4].map(c => `<a class="row c${c}" href="#cau-${c}"><b>Câu ${c}. ${INFO[c][0]}</b><span>${INFO[c][1]}</span><em>${count(c) ? `Xong ${count(c)} trên ${TASKS[c].length} việc` : 'Chưa bắt đầu'}</em></a>`).join('');
  const started = [1, 2, 3, 4].some(count), nx = [1, 3, 2, 4].find(c => count(c) < TASKS[c].length);
  $('next-go').href = nx ? '#cau-' + nx : '#luyen-de';
  $('next-go').textContent = !nx ? 'Xong hết, vào luyện đề' : (started ? 'Học tiếp câu ' : 'Bắt đầu từ câu ') + nx;
  drawCable();
}

// Sợi cáp: bốn đôi dây xoắn tách ra, mỗi đôi chạy vào một câu
function drawCable() {
  const box = $('cable'), svg = box.querySelector('svg'), w = svg.clientWidth, h = svg.clientHeight;
  if (!w || !h) return;
  const jac = Math.min(w * .3, 120), th = Math.max(7, Math.min(15, w / 22)), top = box.getBoundingClientRect().top;
  const cy = h * .5, jh = th * 9.5;
  let out = '';
  [...$('rows').children].forEach((r, i) => {
    const b = r.getBoundingClientRect(), y1 = b.top - top + b.height / 2, y0 = cy + (i - 1.5) * th * 2.1;
    const path = s => { let d = ''; for (let k = 0; k <= 60; k++) { const t = k / 60, e = t * t * (3 - 2 * t), x = jac - 8 + (w - jac + 10) * t; d += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + (y0 + (y1 - y0) * e + s * Math.sin(t * Math.PI * 5) * th * .72).toFixed(1); } return d; };
    const c = `var(--f${i + 1})`, st = 'fill="none" stroke-linejoin="round"';
    out += `<path d="${path(-1)}" ${st} stroke="light-dark(#c9c9c4,#55595f)" stroke-width="${th + 2}"/><path d="${path(-1)}" ${st} stroke="#fff" stroke-width="${th}"/><path d="${path(-1)}" ${st} stroke="${c}" stroke-width="${th * .36}"/>
      <path d="${path(1)}" ${st} stroke="${c}" stroke-width="${th}"/>`;
  });
  svg.innerHTML = out.replaceAll('stroke="light-dark(#c9c9c4,#55595f)"', 'style="stroke:light-dark(#c9c9c4,#55595f)"') +
    `<rect x="-20" y="${cy - jh / 2}" width="${jac + 20}" height="${jh}" rx="10" style="fill:light-dark(#3a3e44,#4a4f56)"/><rect x="-20" y="${cy - jh / 2 + jh * .14}" width="${jac + 12}" height="${jh * .13}" rx="4" fill="#fff" opacity=".22"/>`;
}
const cableRO = new ResizeObserver(drawCable); cableRO.observe($('cable'));

// ===== Điều hướng =====
const VIEWS = ['tong-quan', 'cau-1', 'cau-2', 'cau-3', 'cau-4', 'luyen-de', 'mo-rong'];
let stopPlay = () => {}, jump = '';
function route() {
  const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'tong-quan';
  stopPlay();
  VIEWS.forEach(k => { $('v-' + k).hidden = k !== v; });
  document.querySelectorAll('.tabs a').forEach(a => {
    if (a.hash === '#' + v) { a.setAttribute('aria-current', 'page'); a.parentElement.scrollLeft = a.offsetLeft - 60; } else a.removeAttribute('aria-current');
  });
  scrollTo(0, 0);
  if (v === 'tong-quan') drawCable();
  if (jump) { $(jump)?.scrollIntoView(); jump = ''; }
}
addEventListener('hashchange', route);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]');
  if (!b) return;
  const el = $(b.dataset.go), v = el?.closest('.view'); if (!el) return;
  if (b.dataset.drill) $('dr-s').querySelector(`[data-k="${b.dataset.drill}"]`).click();
  if (b.dataset.sim) $('dev-s').querySelector(`[data-k="${b.dataset.sim}"]`).click();
  if (v.hidden) { jump = b.dataset.go; location.hash = v.id.slice(2); }
  else el.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
});

// ===== Trình phát từng bước, dùng như video =====
const canSpeak = 'speechSynthesis' in window;
const viVoice = () => canSpeak && speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith('vi'));
let voiceOn = false;
function player(root, { n, scene, step, cap, end }) {
  let i = 0, on = false, timer = 0;
  root.innerHTML = `<div class="play"><div class="stage"></div><p class="cap" aria-live="polite"></p><div class="bar"><button class="btn ghost" data-a="prev">Lùi</button><button class="btn" data-a="play">Phát</button><button class="btn ghost" data-a="next">Tiếp</button><div class="dots">${Array.from({ length: n }, (_, k) => `<button aria-label="Bước ${k + 1}" data-k="${k}"></button>`).join('')}</div><button class="btn ghost" data-a="say" hidden></button></div></div>`;
  const stage = root.querySelector('.stage'), say = root.querySelector('[data-a=say]'), play = root.querySelector('[data-a=play]');
  stage.innerHTML = scene();
  const quiet = () => { if (canSpeak) speechSynthesis.cancel(); };
  const stop = () => { on = false; clearTimeout(timer); quiet(); play.textContent = i === n - 1 ? 'Xem lại' : 'Phát'; };
  function show(k) {
    i = Math.max(0, Math.min(n - 1, k)); clearTimeout(timer); quiet();
    step(stage, i); root.querySelector('.cap').textContent = cap(i);
    root.querySelectorAll('.dots button').forEach((d, j) => d.classList.toggle('on', j <= i));
    if (i === n - 1) end?.();
    const last = i === n - 1, v = voiceOn && viVoice(), go = () => { if (on) last ? stop() : show(i + 1); };
    if (v) { const u = new SpeechSynthesisUtterance(cap(i)); u.voice = v; u.lang = v.lang; const at = i; u.onend = () => { if (at === i) timer = setTimeout(go, 400); }; if (on || voiceOn) speechSynthesis.speak(u); }
    else if (on) timer = setTimeout(go, Math.max(2600, cap(i).length * 58));
    play.textContent = on ? 'Dừng' : last ? 'Xem lại' : 'Phát';
  }
  const drawSay = () => { say.hidden = !viVoice(); say.textContent = voiceOn ? 'Tắt đọc' : 'Đọc lời giảng'; };
  root.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'play') { if (on) stop(); else { stopPlay(); stopPlay = stop; on = true; show(i === n - 1 ? 0 : i); } }
    else if (a === 'say') { voiceOn = !voiceOn; drawSay(); if (!voiceOn) quiet(); show(i); }
    else { on = false; show(a === 'prev' ? i - 1 : a === 'next' ? i + 1 : +b.dataset.k); }
  };
  if (canSpeak) speechSynthesis.addEventListener?.('voiceschanged', drawSay);
  drawSay(); step(stage, 0); root.querySelector('.cap').textContent = cap(0); root.querySelector('.dots button').classList.add('on');
}
function seg(el, items, cur, fn) {
  el.innerHTML = items.map(([k, t]) => `<button data-k="${k}" aria-pressed="${k === cur}">${t}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; el.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.k); };
}

// ===== Câu 1 =====
const HN = { T: ['TCP', '20 byte'], I: ['IP', '20 byte'], E: ['MAC', '14 byte'], F: ['FCS', '4 byte'] };
const PNAME = { 0: 'Dữ liệu: 100 byte', T: 'Segment: 120 byte', I: 'Packet: 140 byte', E: 'Frame: 158 byte', B: '1264 bit trên đường truyền' };
player($('enc-p'), {
  n: ENCAP.length, cap: i => ENCAP[i].t, end: () => mark('enc'),
  scene: () => `<div class="enc">${['Máy gửi', 'Máy nhận'].map((t, s) => `<div><h4>${t}</h4>${LAYERS.map(l => `<div class="lay" data-l="${s}${l.n}">${l.n}. ${l.en}</div>`).join('')}</div>`).join('')}<div class="pname"></div><div class="pdu"></div></div>`,
  step(st, i) {
    const s = ENCAP[i], h = s.hdr;
    st.querySelectorAll('.lay').forEach(l => l.classList.toggle('on', l.dataset.l === '' + s.side + s.l));
    st.querySelector('.pname').textContent = PNAME[h[0] || 0];
    st.querySelector('.pdu').innerHTML = h[0] === 'B' ? `<div class="B">${'0100011101000101010101000010000000101111'.repeat(4)}</div>` :
      [...h.filter(x => x !== 'F'), 'D', ...h.filter(x => x === 'F')].map(x => `<div class="${x}">${x === 'D' ? 'Dữ liệu<br>100 byte' : HN[x].join('<br>')}</div>`).join('');
  },
});

let curL = 4;
function drawOsi() {
  $('osi-l').innerHTML = LAYERS.map(l => `<button class="g${l.g}" data-n="${l.n}" aria-pressed="${l.n === curL}">${l.n}. ${l.en}<small>${l.vi}</small></button>`).join('');
  const l = LAYERS.find(x => x.n === curL);
  $('osi-d').innerHTML = `<h3>Tầng ${l.n}. ${l.en}</h3><p>${l.fn}</p><dl><dt>Đơn vị dữ liệu</dt><dd>${l.pdu}</dd><dt>Ví dụ</dt><dd>${l.ex}</dd><dt>Giống như</dt><dd>${l.like}</dd></dl><details><summary>${l.q}</summary><p>${l.a}</p></details>`;
}
$('osi-l').onclick = e => { const b = e.target.closest('button'); if (b) { curL = +b.dataset.n; drawOsi(); $('osi-l').querySelector(`[data-n="${curL}"]`).focus(); } };
drawOsi();
$('map').innerHTML = TCPIP.map(t => `<div class="g${t.g} m${t.g}"><b>${t.name}</b><span>${t.vi}</span></div><div class="g${t.g} m${t.g}"><b>${t.osi}</b><span>Ví dụ: ${t.ex}</span></div>`).join('');

function seqPlayer(root, k) {
  const s = SEQ[k], n = s.actors.length, pc = x => (x + .5) / n * 100;
  const icon = a => /Router/.test(a) ? 'router' : /Server|DNS|Web/.test(a) ? 'web' : 'pc';
  player(root, {
    n: s.m.length, cap: i => s.m[i][3], end: () => mark(k),
    scene: () => `<div class="seq"><div class="lanes">${'<i></i>'.repeat(n)}</div><div class="act">${s.actors.map(a => `<b>${ico(icon(a))}${a}</b>`).join('')}</div>${s.m.map(([a, b, t, , x]) => {
      const l = pc(Math.min(a, b)), w = (pc(Math.max(a, b)) - l) * (x ? .62 : 1);
      return `<div class="msg ${x || ''}"><div class="${a < b ? 'r' : 'l'}" style="left:${l}%;width:${w}%"><span>${t}</span></div></div>`; }).join('')}</div>`,
    step(st, i) { st.querySelectorAll('.msg').forEach((m, j) => { m.classList.toggle('on', j <= i); m.classList.toggle('now', j === i); }); },
  });
}
seg($('tcp-s'), [['tcp', SEQ.tcp.name], ['udp', SEQ.udp.name]], 'tcp', k => { stopPlay(); seqPlayer($('tcp-p'), k); });
seqPlayer($('tcp-p'), 'tcp');

$('proto-t').innerHTML = PROTO_TABLE;

{ // Xếp giao thức vào lớp
  let list, i, wrong;
  const start = () => { list = shuffle(SORT); i = 0; wrong = 0; draw(); };
  const draw = () => {
    if (i >= list.length) { if (wrong <= 2) mark('sort');
      $('sort-g').innerHTML = `<p class="big">Đúng ${list.length - wrong} trên ${list.length}</p><p>${wrong <= 2 ? 'Bạn đã nắm được vị trí các giao thức.' : 'Sai tối đa 2 câu thì được tính là xong. Thử thêm một lượt nhé.'}</p><button class="btn">Chơi lại</button>`;
      $('sort-g').querySelector('button').onclick = start; return; }
    const [p] = list[i];
    $('sort-g').innerHTML = `<div class="meta"><span>Giao thức ${i + 1} trên ${list.length}</span><span>Sai ${wrong}</span></div><p class="big">${p}</p><div class="opts">${TCPIP.map((t, k) => `<button data-k="${k}">${t.name}</button>`).join('')}</div><div class="fb" hidden aria-live="polite"></div>`;
  };
  $('sort-g').addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (b && !b.disabled) {
      const [, a, why] = list[i], ok = +b.dataset.k === a; if (!ok) wrong++;
      $('sort-g').querySelectorAll('[data-k]').forEach(x => { x.disabled = true; if (+x.dataset.k === a) x.classList.add('y'); else if (x === b) x.classList.add('n'); });
      const f = $('sort-g').querySelector('.fb'); f.hidden = false;
      f.innerHTML = `<b class="${ok ? 'y' : 'n'}">${ok ? 'Đúng.' : 'Chưa đúng.'}</b> ${why}<div class="ctl"><button class="btn" data-n>Tiếp</button></div>`; f.querySelector('button').focus({ preventScroll: true });
    } else if (e.target.closest('[data-n]')) { i++; draw(); }
  });
  start();
}

// ===== Câu 2 =====
const SV = ['web', 'dhcp', 'dns', 'http', 'ftp', 'ftpp', 'mail', 'arp', 'arp2', 'proxy', 'relay', 'ping'];
seg($('svc-s'), SV.map(k => [k, SEQ[k].name]), 'web', k => { stopPlay(); seqPlayer($('svc-p'), k); });
seqPlayer($('svc-p'), 'web');
$('svc-table').tBodies[0].innerHTML = SERVICES.map(s => `<tr><td>${s.name}<br><span class="mute" style="font-weight:400;font-size:14px">${s.full}</span></td><td>${s.what}</td><td>${s.port}</td><td>${s.broke}</td></tr>`).join('');
$('dev-table').tBodies[0].innerHTML = DEVICES.map(d => `<tr><td>${d.d}</td><td>${d.l}</td><td>${d.by}</td><td>${d.how}</td><td>${d.col}</td><td>${d.bc}</td></tr>`).join('');
$('errata').tBodies[0].innerHTML = ERRATA.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');

// Đề các năm hỏi gì
$('asked').tHead.rows[0].innerHTML = '<th>Nội dung</th>' + YEARS.map(y => `<th>${y}</th>`).join('');
$('asked').tBodies[0].innerHTML = ASKED.map(([t, , go, a]) => `<tr><td><button class="link" data-go="${go}">${t}</button><span class="small mute">${a.filter(Boolean).length} trên ${YEARS.length} đề</span></td>${a.map(x => `<td class="${x ? '' : 'none'}">${x || 'Không hỏi'}</td>`).join('')}</tr>`).join('');

// ===== Câu 3: từng thiết bị là gì =====
let curD = 'router';
function drawDevInfo() {
  $('dx-l').innerHTML = DEVINFO.map(x => `<button data-k="${x.k}" aria-pressed="${x.k === curD}">${ico(x.icon)}<span>${x.name}</span>${x.exam.length ? '<small>Đã ra đề</small>' : ''}</button>`).join('');
  const x = DEVINFO.find(y => y.k === curD);
  $('dx-d').innerHTML = `<h3>${x.name} là gì?</h3><p class="mute">${x.vi}. ${x.layer}.</p><p class="def">${x.what}</p>
    <h4>Hoạt động thế nào</h4><ol>${x.how.map(t => `<li>${t}</li>`).join('')}</ol>
    <h4>Ví dụ thực tế</h4><ul>${x.ex.map(t => `<li>${t}</li>`).join('')}</ul>
    <h4>Dùng khi nào</h4><p>${x.when}</p><h4>Dễ nhầm</h4><p>${x.mix}</p>
    ${x.more ? `<div class="think">${x.more.map(([q, a]) => `<details><summary>${q}</summary>${a.startsWith('<table') ? a : `<p>${a}</p>`}</details>`).join('')}</div>` : ''}
    ${x.exam.length ? `<h4>Đề đã hỏi</h4><ul>${x.exam.map(([y, q]) => `<li><b>${y}:</b> ${q}</li>`).join('')}</ul>` : '<p class="small">Chưa ra trong 5 đề cuối kỳ bạn có.</p>'}
    <div class="ctl"><button class="btn" data-go="es-${x.essay[0]}">Làm câu tự luận</button>${x.sim ? `<button class="btn ghost" data-go="dev" data-sim="${x.sim}">Gửi thử gói tin</button>` : ''}</div>`;
}
$('dx-l').onclick = e => { const b = e.target.closest('button'); if (!b) return; curD = b.dataset.k; mark('dx-' + curD); drawDevInfo(); $('dx-l').querySelector(`[data-k="${curD}"]`).focus({ preventScroll: true }); if (innerWidth <= 640) $('dx-d').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); };
drawDevInfo();

// ===== Câu 3: mô phỏng thiết bị =====
{
  const four = { A: [13, 20], B: [87, 20], C: [13, 80], D: [87, 80] };
  const PCS = ['A', 'B', 'C', 'D'];
  const DEV = {
    hub: { name: 'Hub', icon: 'hub', pos: { ...four, X: [50, 50] }, links: ['AX', 'BX', 'CX', 'DX'] },
    switch: { name: 'Switch', icon: 'switch', pos: { ...four, X: [50, 50] }, links: ['AX', 'BX', 'CX', 'DX'] },
    router: { name: 'Router', icon: 'router', pos: { A: [11, 18], B: [11, 82], S: [30, 50], X: [50, 50], T: [70, 50], C: [89, 18], D: [89, 82] }, links: ['AS', 'BS', 'SX', 'XT', 'TC', 'TD'] },
    fire: { name: 'Firewall', icon: 'fire', pos: { P: [12, 50], X: [47, 50], W: [87, 20], K: [87, 80] }, links: ['PX', 'XW', 'XK'] },
  };
  const IPS = { A: '192.168.1.10', B: '192.168.1.20', C: '192.168.2.10', D: '192.168.2.20' };
  const RULES = [['Trong ra ngoài, TCP 443 (HTTPS)', 1], ['Ngoài vào trong, thuộc kết nối đã mở', 1], ['Trong ra ngoài, TCP 23 (Telnet)', 0], ['Mọi thứ còn lại', 0]];
  const FLOW = [
    ['Máy nội bộ mở web HTTPS', 'PXW', 0, 'Nhân viên cần lướt web nên có luật cho phép ra cổng 443.'],
    ['Web trả lời kết nối vừa mở', 'WXP', 1, 'Firewall nhớ kết nối do bên trong mở trước, nên cho gói trả lời đi vào. Cách này gọi là theo dõi trạng thái (stateful).'],
    ['Người lạ thử Remote Desktop vào', 'KXP', 3, 'Không luật nào cho phép cổng 3389 từ ngoài vào, nên rơi vào luật cuối và bị chặn.'],
    ['Máy nội bộ dùng Telnet ra ngoài', 'PXW', 2, 'Telnet gửi mật khẩu không mã hoá nên bị cấm bằng một luật riêng.'],
  ];
  let k = 'hub', mac = {}, busy = false, run = 0;
  const net = $('dev-n'), side = $('dev-side');
  const label = (d, id) => id === 'X' ? DEV[d].name : id === 'S' || id === 'T' ? 'Switch' : id === 'P' ? 'Máy nội bộ' : id === 'W' ? 'Web server' : id === 'K' ? 'Người lạ' : `Máy ${id}<small>${d === 'router' ? IPS[id] : 'MAC ' + id + id}</small>`;
  const iconOf = (d, id) => id === 'X' ? DEV[d].icon : id === 'S' || id === 'T' ? 'switch' : id === 'W' ? 'web' : 'pc';
  const intro = { hub: 'Hub không đọc địa chỉ. Hãy gửi từ A tới B rồi xem C và D có nhận được không.', switch: 'Bảng MAC đang trống. Gửi A tới B, rồi gửi B tới A, rồi gửi lại A tới B để thấy switch học dần.', router: 'A và B ở mạng 192.168.1.0/24, C và D ở mạng 192.168.2.0/24. Thử gửi trong cùng mạng, khác mạng, và quảng bá.', fire: 'Chọn một loại lưu lượng rồi gửi. Firewall dò luật từ trên xuống, gặp luật khớp đầu tiên thì dừng.' };
  function log(lines) {
    let extra = '';
    if (k === 'switch') extra = `<h3>Bảng MAC của switch</h3><table><thead><tr><th>MAC</th><th>Cổng</th></tr></thead><tbody>${Object.keys(mac).sort().map(m => `<tr><td>${m}${m}</td><td>${PCS.indexOf(m) + 1}</td></tr>`).join('') || '<tr><td colspan="2">Đang trống</td></tr>'}</tbody></table>`;
    if (k === 'router') extra = `<h3>Bảng định tuyến</h3><table><thead><tr><th>Mạng</th><th>Ra cổng</th></tr></thead><tbody><tr><td>192.168.1.0/24</td><td>Cổng 1</td></tr><tr><td>192.168.2.0/24</td><td>Cổng 2</td></tr></tbody></table>`;
    if (k === 'fire') extra = `<h3>Bộ luật</h3><table><tbody>${RULES.map(([t, ok], i) => `<tr class="${lines.hit === i ? 'hit' : ''}"><td>${i + 1}</td><td>${t}</td><td class="${ok ? 'y-t' : 'n-t'}">${ok ? 'Cho qua' : 'Chặn'}</td></tr>`).join('')}</tbody></table>`;
    side.innerHTML = `<h3>Chuyện gì đã xảy ra</h3>${lines.length > 1 ? `<ol>${lines.map(l => `<li>${l}</li>`).join('')}</ol>` : `<p>${lines[0]}</p>`}${extra}`;
  }
  function draw() {
    const d = DEV[k];
    net.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${d.links.map(([a, b]) => `<line x1="${d.pos[a][0]}" y1="${d.pos[a][1]}" x2="${d.pos[b][0]}" y2="${d.pos[b][1]}"/>`).join('')}</svg>` +
      Object.entries(d.pos).map(([id, [x, y]]) => `<div class="node ${id === 'X' ? 'big2' : ''}" data-id="${id}" style="left:${x}%;top:${y}%">${ico(iconOf(k, id))}<br>${label(k, id)}</div>`).join('');
    $('dev-c').innerHTML = k === 'fire' ? `<label>Lưu lượng<select id="dv-f">${FLOW.map((f, i) => `<option value="${i}">${f[0]}</option>`).join('')}</select></label><button class="btn" id="dv-go">Gửi</button>` :
      `<label>Từ<select id="dv-a">${PCS.map(p => `<option value="${p}">Máy ${p}</option>`).join('')}</select></label><label>Tới<select id="dv-b">${PCS.map(p => `<option value="${p}" ${p === 'B' ? 'selected' : ''}>Máy ${p}</option>`).join('')}<option value="*">Tất cả (quảng bá)</option></select></label><button class="btn" id="dv-go">Gửi</button>${k === 'switch' ? '<button class="btn ghost" id="dv-x">Xoá bảng MAC</button>' : ''}`;
    $('dv-go').onclick = send;
    if ($('dv-x')) $('dv-x').onclick = () => { if (!busy) { mac = {}; log(['Đã xoá bảng MAC. Lần gửi tới, switch lại phải phát tràn.']); } };
  }
  async function move(path) {
    const pos = DEV[k].pos, dot = document.createElement('div'); dot.className = 'dot'; net.append(dot);
    for (let i = 1; i < path.length; i++) {
      const [x0, y0] = pos[path[i - 1]], [x1, y1] = pos[path[i]];
      dot.style.left = x1 + '%'; dot.style.top = y1 + '%';
      if (!calm.matches && !document.hidden) await Promise.race([new Promise(r => setTimeout(r, 800)), dot.animate([{ left: x0 + '%', top: y0 + '%' }, { left: x1 + '%', top: y1 + '%' }], { duration: 650, easing: 'ease-in-out' }).finished.catch(() => {})]);
    }
    dot.remove();
  }
  const flag = (id, c) => net.querySelector(`[data-id="${id}"]`)?.classList.add(c);
  async function send() {
    if (busy) return;
    const my = ++run, dv = k;
    net.querySelectorAll('.node').forEach(n => n.classList.remove('got', 'drop'));
    if (k === 'fire') {
      const [, path, rule, why] = FLOW[+$('dv-f').value], ok = RULES[rule][1]; busy = true;
      await move(path.slice(0, 2)); if (my !== run) return;
      if (ok) { await move(path.slice(1)); if (my !== run) return; flag(path[2], 'got'); } else flag('X', 'drop');
      busy = false; const l = [`Khớp luật ${rule + 1}: <b>${ok ? 'cho qua' : 'chặn'}</b>. ${why}`]; l.hit = rule; log(l); mark('fire'); return;
    }
    const a = $('dv-a').value, b = $('dv-b').value, all = b === '*';
    if (a === b) { log(['Máy gửi và máy nhận đang trùng nhau. Hãy chọn hai máy khác nhau.']); return; }
    busy = true; const L = [], rest = PCS.filter(p => p !== a);
    if (k !== 'router') {
      await move([a, 'X']); if (my !== run) return;
      let to = rest;
      if (k === 'hub') L.push(`Hub nhận tín hiệu từ cổng của ${a} và phát ra mọi cổng còn lại. Nó không biết ai là người nhận.`);
      else {
        const isNew = !mac[a]; mac[a] = 1;
        L.push(isNew ? `Switch đọc MAC <b>nguồn</b> và ghi nhớ: ${a} nằm ở cổng ${PCS.indexOf(a) + 1}.` : `Switch đã biết ${a} ở cổng ${PCS.indexOf(a) + 1}.`);
        if (all) L.push('Đích là địa chỉ quảng bá, nên switch phát ra mọi cổng còn lại.');
        else if (mac[b]) { to = [b]; L.push(`Tra bảng thấy ${b} ở cổng ${PCS.indexOf(b) + 1}, nên chỉ gửi ra đúng cổng đó. Các máy khác không thấy gì.`); }
        else L.push(`Chưa biết ${b} ở cổng nào, nên phát tràn (flood) ra mọi cổng còn lại.`);
      }
      await Promise.all(to.map(p => move(['X', p]))); if (my !== run) return;
      to.forEach(p => flag(p, all || p === b ? 'got' : 'drop'));
      const ig = to.filter(p => !all && p !== b);
      L.push(all ? 'Mọi máy đều nhận gói quảng bá.' : ig.length ? `${b} nhận. ${ig.join(' và ')} cũng thấy frame nhưng bỏ qua vì MAC đích không phải của mình.` : `Chỉ ${b} nhận được.`);
    } else {
      const left = p => 'AB'.includes(p), s = left(a) ? 'S' : 'T', o = left(a) ? 'T' : 'S', mate = rest.find(p => left(p) === left(a));
      if (all) {
        await move([a, s]); await Promise.all([move([s, mate]), move([s, 'X'])]); if (my !== run) return;
        flag(mate, 'got'); flag('X', 'drop');
        L.push(`Switch phát gói quảng bá tới ${mate} và tới router.`, 'Router <b>không chuyển tiếp</b> quảng bá sang mạng kia. Vì vậy mỗi cổng router là một miền quảng bá riêng.');
      } else if (left(a) === left(b)) {
        await move([a, s, b]); if (my !== run) return; flag(b, 'got');
        L.push(`${a} so IP đích với subnet mask, thấy ${b} cùng mạng.`, 'Frame đi thẳng qua switch, router không tham gia.');
      } else {
        await move([a, s, 'X', o, b]); if (my !== run) return; flag(b, 'got');
        L.push(`${a} thấy ${IPS[b]} khác mạng, nên gửi frame tới MAC của gateway (router).`, `Router gỡ frame, đọc IP đích, tra bảng định tuyến và chọn cổng ${left(b) ? 1 : 2}.`, 'Router tạo frame mới: <b>MAC thay đổi, IP nguồn và đích giữ nguyên</b>, TTL giảm 1.', `Switch bên kia chuyển frame tới ${b}.`);
      }
    }
    busy = false; log(L); mark(dv);
  }
  const open = x => { k = x; run++; busy = false; mac = {}; draw(); log([intro[k]]); };
  seg($('dev-s'), Object.entries(DEV).map(([x, d]) => [x, d.name]), 'hub', open);
  open('hub');
}

// ===== Câu 4: soi bit =====
let bip = Net.parse('192.168.1.77'), bp = 26;
const kindOf = v => { const i = Net.info(v, bp); return v === i.net ? 'Địa chỉ mạng' : v === i.bcast ? 'Địa chỉ broadcast' : 'Địa chỉ host'; };
function drawBits() {
  const c = Net.cls(bip), i = Net.info(bip, bp), def = c.def ?? 0, o = [24, 16, 8, 0].map(s => (bip >>> s) & 255);
  $('bx-p').value = bp; $('bx-pv').textContent = '/' + bp;
  if (document.activeElement !== $('bx-ip')) $('bx-ip').value = Net.str(bip);
  $('bx-o').innerHTML = o.map((v, k) => {
    const cells = f => Array.from({ length: 8 }, (_, j) => f(k * 8 + j, j)).join(''), m = Net.mask(bp), bit = (x, q) => (x >>> (31 - q)) & 1;
    const cl = q => q >= bp ? 'bh' : q < def || !def ? 'bn' : 'bb';
    return `<div class="oct"><b>${v}</b><div class="bitrow">${cells(q => `<button class="${cl(q)}" data-q="${q}" aria-label="Bit ${q + 1}, giá trị ${bit(bip, q)}">${bit(bip, q)}</button>`)}</div><p class="rl">Mask ${(m >>> (24 - k * 8)) & 255}</p><div class="bitrow">${cells(q => `<span>${bit(m, q)}</span>`)}</div></div>`;
  }).join('');
  const sub = c.def && bp > c.def ? 2 ** (bp - c.def) : 0;
  $('bx-r').innerHTML = `<table><tbody>${[['Đây là', kindOf(bip)], ['Lớp', c.name + (Net.isPrivate(bip) ? ', dùng riêng' : '')], ['Subnet mask', Net.str(i.mask)], ['Địa chỉ mạng', Net.str(i.net) + '/' + bp], ['Host đầu', Net.str(i.first)], ['Host cuối', Net.str(i.last)], ['Broadcast', Net.str(i.bcast)], ['Số host', i.hosts.toLocaleString('vi-VN')], ['Số mạng con', sub ? `2^${bp - c.def} = ${sub.toLocaleString('vi-VN')}` : c.def && bp < c.def ? `Gộp ${2 ** (c.def - bp)} mạng lớp ${c.name}` : 'Không mượn bit']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table>`;
  const k = Math.min(3, Math.floor(bp / 8)), blk = 256 >> (bp % 8), v = o[k], st = v - v % blk, nth = ['nhất', 'hai', 'ba', 'tư'][k];
  $('bx-s').innerHTML = `<h3 style="margin-top:0">Cách tính nhanh trên giấy</h3><ol>
    <li>/${bp} có mask <span class="mono">${Net.str(i.mask)}</span>. Octet cần xét là octet thứ ${nth}.</li>
    <li>Bước nhảy = 256 − ${256 - blk} = <b>${blk}</b>.</li>
    <li>${v} chia ${blk} được ${v / blk | 0}, dư ${v % blk}. Vậy khối bắt đầu ở ${v / blk | 0} × ${blk} = <b>${st}</b>.</li>
    <li>Địa chỉ mạng: <span class="mono">${Net.str(i.net)}</span>.</li>
    <li>Khối kết thúc ở ${st} + ${blk} − 1 = <b>${st + blk - 1}</b>${k < 3 ? ', các octet sau là 255' : ''}. Broadcast: <span class="mono">${Net.str(i.bcast)}</span>.</li>
    <li>Còn ${32 - bp} bit host, nên có 2^${32 - bp} − 2 = <b>${i.hosts.toLocaleString('vi-VN')}</b> host.</li></ol>`;
  $('bx-bt').textContent = `Octet thứ ${nth} được cắt thành ${256 / blk} khối, mỗi khối ${blk}. Số ${v} rơi vào khối ${st}–${st + blk - 1}.`;
  $('bx-b').innerHTML = Array.from({ length: 256 / blk }, (_, j) => `<div class="${j * blk === st ? 'on' : ''}">${blk >= 32 ? j * blk : ''}</div>`).join('');
}
$('bx-p').oninput = e => { bp = +e.target.value; mark('bits'); drawBits(); };
$('bx-ip').oninput = e => { const v = Net.parse(e.target.value), c = v === null ? null : Net.cls(v); $('bx-e').textContent = v === null ? 'Địa chỉ cần 4 số từ 0 đến 255, cách nhau bằng dấu chấm.' : c.def === null ? 'Lớp D và E không dùng để gán cho máy hay chia mạng con.' : ''; if (v !== null) { bip = v; drawBits(); } };
$('bx-o').onclick = e => { const b = e.target.closest('[data-q]'); if (!b) return; bip = (bip ^ (1 << (31 - b.dataset.q))) >>> 0; mark('bits'); $('bx-e').textContent = ''; drawBits(); $('bx-o').querySelector(`[data-q="${b.dataset.q}"]`).focus(); };
$('bx-ip').value = Net.str(bip); drawBits();
$('pk').tBodies[0].innerHTML = [24, 25, 26, 27, 28, 29, 30].map(p => `<tr><td>/${p}</td><td>${Net.mask(p) & 255}</td><td><b>${Net.size(p)}</b></td><td>${Net.hosts(p)}</td></tr>`).join('');

// ----- Lớp IP và CIDR
$('cls-t').tBodies[0].innerHTML = CLASSES.map(r => `<tr>${r.map((c, i) => `<td>${i ? c : 'Lớp ' + c}</td>`).join('')}</tr>`).join('');
$('cd-t').innerHTML = CIDR_TABLE;
const roleOf = (v, p) => v === Net.net(v, p) ? 'địa chỉ mạng' : v === Net.bcast(v, p) ? 'địa chỉ broadcast' : 'địa chỉ host';
function drawCidr() {
  const m = $('cd-ip').value.trim().match(/^([\d.]+)\s*\/\s*(\d{1,2})$/), v = m ? Net.parse(m[1]) : null, p = m ? +m[2] : 0, c = v === null ? null : Net.cls(v);
  const err = v === null ? 'Nhập theo dạng 203.162.10.0/22.' : !/^[ABC]$/.test(c.name) ? 'Hãy dùng địa chỉ lớp A, B hoặc C.' : p < 8 || p > 30 ? 'Prefix từ /8 đến /30.' : '';
  $('cd-e').textContent = err; if (err) return;
  const bits = n => Array.from({ length: 32 }, (_, i) => `<i class="${i < n ? 'bn' : 'bh'}">${(v >>> (31 - i)) & 1}</i>`).join('');
  const row = (t, n, why) => `<div class="card"><h3>${t}</h3><p>${why}</p><div class="b32" aria-hidden="true">${bits(n)}</div><dl><dt>Mạng chứa nó</dt><dd class="mono">${Net.str(Net.net(v, n))}/${n}</dd><dt>Broadcast</dt><dd class="mono">${Net.str(Net.bcast(v, n))}</dd><dt>Số host</dt><dd class="mono">${Net.hosts(n).toLocaleString('vi-VN')}</dd><dt>Kết luận</dt><dd><b>${Net.str(v)} là ${roleOf(v, n)}</b></dd></dl></div>`;
  const lead = { A: '0', B: '10', C: '110' }[c.name], a = roleOf(v, c.def), b = roleOf(v, p), k = 2 ** Math.abs(c.def - p);
  const rel = p < c.def ? `Khối /${p} gộp ${k.toLocaleString('vi-VN')} mạng lớp ${c.name}, từ ${Net.str(Net.net(v, p))} đến ${Net.str(Net.net(Net.bcast(v, p), c.def))}. Theo lớp thì không ghép được như vậy.` : p > c.def ? `Mạng lớp ${c.name} này được chia nhỏ thành ${k.toLocaleString('vi-VN')} khối /${p}. Nhờ prefix, router biết chính xác địa chỉ nằm ở khối nào.` : `Prefix trùng với mask mặc định của lớp ${c.name}, nên hai cách cho kết quả giống nhau.`;
  $('cd-r').innerHTML = `<div class="pair">${row('Theo lớp', c.def, `Bit đầu là ${lead}, vậy là lớp ${c.name}, phần mạng cố định ${c.def} bit. Prefix bị bỏ qua.`)}${row('Theo CIDR', p, `Prefix /${p} nói thẳng: ${p} bit đầu là phần mạng. Không quan tâm tới lớp.`)}</div><p class="${a !== b ? 'warn' : 'tip'}">${a !== b ? `<b>Hai cơ chế kết luận khác nhau.</b> Khi đề có ghi prefix, hãy theo CIDR: đây là ${b}. ` : ''}${rel}</p>`;
}
$('cd-ip').value = CIDR_DEMO[0]; $('cd-ip').oninput = () => { mark('cidr'); drawCidr(); };
seg($('cd-s'), CIDR_DEMO.map(x => [x, x]), CIDR_DEMO[0], x => { $('cd-ip').value = x; mark('cidr'); drawCidr(); });
drawCidr();

// ----- Chia đều
const prefOpts = (a, b, cur) => Array.from({ length: b - a + 1 }, (_, i) => `<option ${a + i === cur ? 'selected' : ''} value="${a + i}">/${a + i}</option>`).join('');
$('ev-ip').value = '192.168.1.0'; $('ev-n').value = 4; $('ev-p').innerHTML = prefOpts(8, 28, 24);
function drawEven() {
  const base = Net.parse($('ev-ip').value), p = +$('ev-p').value, n = Math.floor(+$('ev-n').value), R = $('ev-r');
  if (base === null) { R.innerHTML = '<p class="err">Mạng gốc chưa đúng dạng, ví dụ 192.168.1.0.</p>'; return; }
  if (!(n >= 2 && n <= 64)) { R.innerHTML = '<p class="err">Nhập số mạng con từ 2 đến 64.</p>'; return; }
  const x = Math.ceil(Math.log2(n)), q = p + x;
  if (q > 30) { R.innerHTML = `<p class="verd n-t">Không chia được</p><p>Cần mượn ${x} bit, prefix thành /${q}. Phải còn ít nhất 2 bit host, nên prefix lớn nhất là /30. Từ /${p} chỉ chia được tối đa ${2 ** (30 - p)} mạng con.</p>`; return; }
  const root = Net.net(base, p), list = Net.split(base, p, q, 16);
  R.innerHTML = `<p>Tìm x nhỏ nhất để 2^x ≥ ${n}: x = <b>${x}</b>, tạo ra ${2 ** x} mạng con${2 ** x > n ? `, dư ${2 ** x - n}` : ''}. Prefix mới /${p} + ${x} = <b>/${q}</b>, mỗi mạng ${Net.hosts(q).toLocaleString('vi-VN')} host.</p>${root !== base ? `<p class="warn">${Net.str(base)} không phải địa chỉ mạng của /${p}. Bảng dưới tính từ mạng ${Net.str(root)}/${p}.</p>` : ''}${ipTable(list.map((b, i) => ['Mạng ' + (i + 1), b]))}${2 ** x > 16 ? `<p class="small">Hiện 16 mạng đầu trong tổng số ${2 ** x}. Các mạng sau tiếp tục cộng thêm bước nhảy.</p>` : ''}`;
}
['ev-ip', 'ev-p', 'ev-n'].forEach(i => $(i).addEventListener('input', drawEven));
drawEven();

// ----- Có chia được không
let vl = { rooms: [] };
$('vl-p').innerHTML = prefOpts(16, 28, 24); $('vl-g').checked = true;
function loadPreset(i) { const p = PRESETS[i]; vl.rooms = p.rooms.map(([name, n]) => ({ name, n })); $('vl-ip').value = p.base; $('vl-p').value = p.p; $('vl-l').value = p.links; drawRooms(); drawVl(); }
function drawRooms() {
  $('vl-rooms').innerHTML = vl.rooms.map((r, i) => `<div class="room"><label>Tên phòng<input id="rn${i}" data-i="${i}" data-f="name" maxlength="20" value="${esc(r.name)}"></label><label>Số máy<input id="rc${i}" data-i="${i}" data-f="n" type="number" min="1" max="4000" inputmode="numeric" value="${r.n}"></label><button data-del="${i}" aria-label="Xoá ${esc(r.name)}">×</button></div>`).join('');
  $('vl-add').disabled = vl.rooms.length >= 8;
}
$('vl-rooms').oninput = e => { const { i, f } = e.target.dataset; vl.rooms[i][f] = f === 'n' ? Math.floor(+e.target.value) : e.target.value; drawVl(); };
$('vl-rooms').onclick = e => { const b = e.target.closest('[data-del]'); if (b && vl.rooms.length > 1) { vl.rooms.splice(+b.dataset.del, 1); drawRooms(); drawVl(); } };
$('vl-add').onclick = () => { vl.rooms.push({ name: 'Phòng ' + (vl.rooms.length + 1), n: 20 }); drawRooms(); drawVl(); };
['vl-ip', 'vl-p', 'vl-l', 'vl-g'].forEach(i => $(i).addEventListener('input', () => drawVl()));
const upper = s => s.replace(/^./, c => c.toUpperCase());
function drawVl() {
  const R = $('vl-r'), base = Net.parse($('vl-ip').value), p = +$('vl-p').value, links = Math.floor(+$('vl-l').value), gw = $('vl-g').checked;
  if (base === null) { R.innerHTML = '<p class="err">Dải được cấp chưa đúng dạng, ví dụ 192.168.0.0.</p>'; return; }
  if (!(links >= 0 && links <= 12)) { R.innerHTML = '<p class="err">Số đường nối từ 0 đến 12.</p>'; return; }
  if (vl.rooms.some(r => !(r.n >= 1 && r.n <= 4000))) { R.innerHTML = '<p class="err">Số máy mỗi phòng từ 1 đến 4000.</p>'; return; }
  const v = Net.vlsm(base, p, vl.rooms, links, gw), tot = Math.max(v.used, v.cap), hue = {}; let hc = 0;
  v.blocks.forEach(b => { if (!b.link) hue[b.i] = hc++ % 4 + 1; });
  const why = v.blocks.filter(b => !b.link).map(b => `<li><b>${esc(b.name)}</b>: ${b.n} máy${gw ? ' + 1 gateway' : ''} = ${b.need} địa chỉ. ${b.p < 30 ? `/${b.p + 1} chỉ có ${Net.hosts(b.p + 1)} host, không đủ, nên` : 'Dùng'} lấy <b>/${b.p}</b> (${b.hosts} host, khối ${b.size}).</li>`).join('') + (links ? `<li><b>${links} đường nối router</b>: mỗi đường 2 địa chỉ, dùng <b>/30</b> (khối 4), tổng ${links * 4}.</li>` : '');
  const sum = v.blocks.filter(b => !b.link).map(b => b.size).concat(links ? [links + ' × 4'] : []).join(' + ');
  const note = !v.ok && v.roomSum <= v.cap ? '<p>Riêng các phòng thì vừa, nhưng không còn chỗ cho đường nối giữa các router. Có thể lấy địa chỉ đường nối từ một dải khác.</p>' : !v.ok && v.machines <= v.cap - 2 ? `<p>Để ý bẫy: tổng số máy chỉ là ${v.machines}, nhỏ hơn ${v.cap - 2}. Nhưng phải so tổng <b>kích thước khối</b>, vì mỗi khối là luỹ thừa của 2.</p>` : '';
  const bar = b => `<div class="${b.link ? 'ln' : 'g' + (hue[b.i] - 1)} ${b.fit ? '' : 'over'}" style="flex:${b.size}" title="${esc(b.name)}: ${b.size} địa chỉ">${b.size / tot >= .11 ? `<span>${esc(b.name)}</span><span>${b.size}</span>` : ''}</div>`;
  const free = v.cap - v.used, capAt = v.cap / tot * 100;
  let html = `<p class="verd ${v.ok ? 'y-t' : 'n-t'}">${v.ok ? 'Chia được' : 'Không chia được'}</p><p>Mỗi mạng một khối: ${sum} = <b>${v.used}</b> ${v.ok ? '≤' : '>'} <b>${v.cap}</b> địa chỉ của /${p}.${v.ok && free ? ` Còn dư ${free} địa chỉ.` : ''}</p>${note}
    <div class="vbar">${v.blocks.map(bar).join('')}${free > 0 ? `<div class="free" style="flex:${free}">${free / tot >= .1 ? 'Còn dư' : ''}</div>` : ''}</div><div class="cap2"><i class="${capAt > 50 ? 'rt' : ''}" style="left:${capAt}%">Hết dải /${p}: ${v.cap}</i></div>
    <h3>Vì sao chọn các khối này</h3><ul>${why}</ul>`;
  if (v.start !== base) html += `<p class="warn">${Net.str(base)} không phải địa chỉ mạng của /${p}. Đang tính từ ${Net.str(v.start)}/${p}.</p>`;
  const tb = b => ipTable(b.map(x => [esc(x.name), x]), 'Mạng');
  if (v.ok) html += `<h3>Bảng phân hoạch</h3>${tb(v.blocks)}`;
  else { const w = Net.vlsm(base, v.fitP, vl.rooms, links, gw); html += `<h3>Giải pháp: dùng dải lớn hơn, nhỏ nhất là /${v.fitP}</h3><p>${Net.isPrivate(base) ? 'Đây là dải dùng riêng nên người quản trị mở rộng được.' : 'Đây là địa chỉ công cộng nên phải xin nhà cung cấp cấp thêm, hoặc dùng địa chỉ dùng riêng bên trong và NAT.'}</p>${tb(w.blocks)}`; }
  R.innerHTML = html;
}
seg($('vl-ps'), PRESETS.map((p, i) => ['' + i, p.name]), '0', i => { loadPreset(+i); mark('vl' + i); });
loadPreset(0);

// ----- Luyện tính
const cBase = () => pick([() => [192, 168, rnd(0, 254)], () => [203, rnd(0, 254), rnd(0, 254)], () => [172, rnd(16, 31), rnd(0, 254)], () => [10, rnd(0, 254), rnd(0, 254)]])();
const rIp = () => { const [a, b, c] = cBase(); return ((a << 24) | (b << 16) | (c << 8)) >>> 0; };
const GEN = {
  find: { name: 'Tìm mạng chứa host', make() {
    const p = rnd(25, 29), b = rIp() + Net.size(p) * rnd(0, 2 ** (p - 24) - 1), h = b + rnd(1, Net.size(p) - 2), i = Net.info(h, p), blk = Net.size(p), o = h & 255;
    return { q: `Một máy có địa chỉ <span class="mono">${Net.str(h)}/${p}</span>. Tìm thông tin của mạng chứa máy này.`,
      f: [['Địa chỉ mạng', Net.str(i.net)], ['Broadcast', Net.str(i.bcast)], ['Host đầu', Net.str(i.first)], ['Host cuối', Net.str(i.last)], ['Số host', i.hosts]],
      h: [`/${p} còn ${32 - p} bit host, nên khối có 2^${32 - p} = ${blk} địa chỉ.`, `Các khối bắt đầu ở bội số của ${blk}. ${o} nằm giữa bội số nào?`, `Khối bắt đầu ở ${o - o % blk}, khối kế tiếp ở ${o - o % blk + blk}.`],
      s: `Bước nhảy ${blk}. ${o} = ${o / blk | 0} × ${blk} + ${o % blk}, nên mạng là .${i.net & 255}, broadcast là .${i.bcast & 255}. Host từ .${i.first & 255} đến .${i.last & 255}. Số host 2^${32 - p} − 2 = ${i.hosts}.`, i };
  } },
  need: { name: 'Chọn prefix theo số máy', make() {
    const edge = pick([14, 15, 30, 31, 32, 62, 63, 64, 126, 127, rnd(5, 250), rnd(5, 250), rnd(5, 250)]), p = Net.prefixFor(edge);
    return { q: `Một phòng cần <b>${edge}</b> địa chỉ host (đã tính cả gateway). Chọn mạng con nhỏ nhất đủ dùng.`, f: [['Prefix', '/' + p], ['Subnet mask', Net.str(Net.mask(p))], ['Số host tối đa', Net.hosts(p)]],
      h: ['Tìm h nhỏ nhất để 2^h − 2 ≥ số host cần.', `Thử 2^${31 - p} − 2 = ${2 ** (31 - p) - 2} và 2^${32 - p} − 2 = ${Net.hosts(p)}.`, 'Prefix = 32 − h.'],
      s: `2^${32 - p} − 2 = ${Net.hosts(p)} ≥ ${edge}, còn 2^${31 - p} − 2 = ${2 ** (31 - p) - 2} thì không đủ. h = ${32 - p}, prefix = 32 − ${32 - p} = /${p}.` };
  } },
  fit: { name: 'Có chia được không', make() {
    const want = Math.random() < .5; let r, v, n = 0;
    do { r = Array.from({ length: rnd(2, 4) }, (_, i) => ({ name: 'Phòng ' + (i + 1), n: rnd(2, 26) * 5 })); v = Net.vlsm(rIp(), 24, r, r.length - 1, true); n++; } while ((v.ok !== want || (!v.ok && v.machines > 254) || (v.ok && v.used < 150)) && n < 800);
    const parts = v.blocks.filter(b => !b.link);
    return { q: `Dải <span class="mono">${Net.str(v.start)}/24</span>. ${r.map(x => `${x.name} có ${x.n} máy`).join(', ')}. Mỗi phòng một router có gateway trong mạng của phòng, nối thành chuỗi ${r.map((_, i) => i + 1).join(' ⇔ ')}. Mỗi phòng một mạng con. Chia được không?`,
      f: [['Tổng kích thước các khối', v.used], ['Kết luận', v.ok ? 'Chia được' : 'Không chia được', ['Chia được', 'Không chia được']]],
      h: ['Mỗi phòng cần số máy + 1 gateway. Tìm khối luỹ thừa 2 nhỏ nhất, nhớ trừ 2 địa chỉ.', `Có ${r.length - 1} đường nối router, mỗi đường một khối 4.`, `Khối của các phòng: ${parts.map(b => `${b.name} là ${b.size}`).join(', ')}.`],
      s: `${parts.map(b => b.size).join(' + ')} + ${r.length - 1} × 4 = ${v.used} ${v.ok ? '≤' : '>'} 256, nên <b>${v.ok ? 'chia được' : 'không chia được'}</b>.` };
  } },
  same: { name: 'Cùng mạng hay khác mạng', make() {
    const p = rnd(25, 29), blk = Net.size(p), b = rIp() + blk * rnd(0, 2 ** (p - 24) - 2), same = Math.random() < .5, x = b + rnd(1, blk - 2);
    let y; do { y = (same ? b : b + blk) + rnd(1, blk - 2); } while (y === x);
    const nx = Net.net(x, p), ny = Net.net(y, p);
    return { q: `Hai máy <span class="mono">${Net.str(x)}</span> và <span class="mono">${Net.str(y)}</span> cùng dùng mask <span class="mono">${Net.str(Net.mask(p))}</span>. Chúng có cùng mạng không?`,
      f: [['Mạng của máy thứ nhất', Net.str(nx)], ['Mạng của máy thứ hai', Net.str(ny)], ['Kết luận', same ? 'Cùng mạng' : 'Khác mạng', ['Cùng mạng', 'Khác mạng']]],
      h: [`Octet cuối của mask là ${256 - blk}, nên bước nhảy là ${blk}.`, 'Tìm địa chỉ mạng của từng máy rồi so sánh.'],
      s: `Bước nhảy ${blk}. Mạng của hai máy là ${Net.str(nx)} và ${Net.str(ny)}, ${same ? 'giống nhau nên cùng mạng' : 'khác nhau nên phải đi qua router mới liên lạc được'}.` };
  } },
  role: { name: 'Lớp nào, host hay mạng', make() {
    const p = rnd(20, 28), a = pick([rnd(1, 126), rnd(128, 191), rnd(192, 223)]), b = Net.net(((a << 24) | (rnd(0, 254) << 16) | (rnd(0, 254) << 8) | rnd(0, 255)) >>> 0, p), t = Math.random();
    const v = t < .3 ? b : t < .5 ? b + Net.size(p) - 1 : p < 24 && t < .75 ? b + 256 * rnd(1, 2 ** (24 - p) - 1) : b + rnd(1, Net.size(p) - 2);
    const i = Net.info(v, p), c = Net.cls(v).name, k = v === i.net ? 'Địa chỉ mạng' : v === i.bcast ? 'Broadcast' : 'Host', three = p < 24, blk = three ? 2 ** (24 - p) : Net.size(p), o = three ? (v >>> 8) & 255 : v & 255;
    return { q: `Cho địa chỉ <span class="mono">${Net.str(v)}/${p}</span>. Địa chỉ này thuộc lớp nào, là loại địa chỉ gì?`,
      f: [['Thuộc lớp', c, ['A', 'B', 'C']], ['Loại địa chỉ', k, ['Host', 'Địa chỉ mạng', 'Broadcast']], ['Địa chỉ mạng', Net.str(i.net)]],
      h: ['Lớp A: 1 đến 126. Lớp B: 128 đến 191. Lớp C: 192 đến 223.', `/${p} có bước nhảy ${blk} ở octet thứ ${three ? 'ba' : 'tư'}. Khối chứa ${o} bắt đầu ở đâu?`, 'So địa chỉ đã cho với địa chỉ mạng và broadcast vừa tìm.'],
      s: `Octet đầu ${a} nên thuộc lớp ${c}. Bước nhảy ${blk} ở octet thứ ${three ? 'ba' : 'tư'}, ${o} nằm trong khối ${o - o % blk} đến ${o - o % blk + blk - 1}. Mạng là ${Net.str(i.net)}/${p}, broadcast ${Net.str(i.bcast)}. Vậy đây là ${k === 'Host' ? 'địa chỉ host' : k === 'Broadcast' ? 'địa chỉ broadcast' : 'địa chỉ mạng'}.`, i };
  } },
  max: { name: 'Chia tối đa', make() {
    const d = pick([8, 16, 24, 24, 24]), a = d === 8 ? rnd(1, 126) : d === 16 ? rnd(128, 191) : rnd(192, 223), v = Net.net(((a << 24) | (rnd(0, 254) << 16) | (rnd(0, 254) << 8)) >>> 0, d), x = 30 - d;
    return { q: `Chia mạng <span class="mono">${Net.str(v)}/${d}</span> với số mạng con <b>tối đa</b>, mỗi mạng vẫn phải có host dùng được. Tính đủ 2^n, không bỏ mạng đầu và mạng cuối.`,
      f: [['Số bit mượn', x], ['Số mạng con', 2 ** x], ['Số host mỗi mạng', 2], ['Subnet mask mới', '255.255.255.252']],
      h: [`Phần host đang có ${32 - d} bit.`, 'Phải giữ lại ít nhất 2 bit host, vì 2² − 2 = 2 host.', `Số bit mượn = ${32 - d} − 2.`],
      s: `Phần host ${32 - d} bit, giữ lại 2 bit nên mượn ${x} bit. Số mạng con 2^${x} = ${(2 ** x).toLocaleString('vi-VN')}, mỗi mạng 2² − 2 = 2 host, prefix /30. Theo quy tắc cũ trong slide thì số mạng con là 2^${x} − 2 = ${(2 ** x - 2).toLocaleString('vi-VN')}.` };
  } },
  super: { name: 'Dạng bài thầy giao', make() {
    const p = rnd(20, 23), n = pick([3, 5, 6, 7, 9, 10, 12]), x = Math.ceil(Math.log2(n)), q = p + x, b = Net.net(rIp(), p), t = Math.random(), blk = 2 ** (24 - p);
    const v = t < .2 ? b : t < .7 ? b + 256 * rnd(1, blk - 1) : b + rnd(1, Net.size(p) - 2), i = Net.info(v, p), j = rnd(2, n), s = Net.info(b + (j - 1) * Net.size(q), q), o = (v >>> 8) & 255;
    return { q: `Cho địa chỉ <span class="mono">${Net.str(v)}/${p}</span>. Xác định đây là địa chỉ host hay địa chỉ đường mạng, rồi chia đường mạng đó thành <b>${n}</b> mạng con bằng nhau.`,
      f: [['Loại địa chỉ', v === b ? 'Địa chỉ mạng' : 'Host', ['Host', 'Địa chỉ mạng']], ['Địa chỉ mạng', Net.str(b)], ['Số bit mượn', x], ['Prefix mới', '/' + q], ['Số host mỗi mạng', Net.hosts(q)], [`Địa chỉ mạng con thứ ${j}`, Net.str(s.net)]],
      h: [`/${p} có bước nhảy ${blk} ở octet thứ ba. Đừng vội nhìn octet cuối.`, `Khối chứa ${o} bắt đầu ở ${o - o % blk}.`, `Tìm x nhỏ nhất để 2^x ≥ ${n}. Số mạng con luôn là luỹ thừa của 2.`, `Mạng con thứ ${j} cách mạng đầu (${j} − 1) × ${Net.size(q)} địa chỉ. Mỗi khi đủ 256 thì tăng octet thứ ba thêm 1.`],
      s: `Bước nhảy ${blk}, ${o} nằm trong khối ${o - o % blk} đến ${o - o % blk + blk - 1}, nên mạng là ${Net.str(b)}/${p} và địa chỉ đã cho là ${v === b ? 'địa chỉ mạng' : 'địa chỉ host'}. Vì 2^${x} = ${2 ** x} ≥ ${n} nên mượn ${x} bit, prefix /${q}, mỗi mạng ${Net.hosts(q)} host${2 ** x > n ? `, dư ${2 ** x - n} mạng` : ''}. Mạng con thứ ${j}: ${Net.str(s.net)}/${q}.`, i };
  } },
  split: { name: 'Chia đều', make() {
    const x = rnd(1, 4), k = 2 ** x, q = 24 + x, b = rIp(), j = rnd(1, k), t = Net.info(b + (j - 1) * Net.size(q), q);
    return { q: `Chia <span class="mono">${Net.str(b)}/24</span> thành <b>${k}</b> mạng con bằng nhau. Điền thông tin và cho biết mạng con thứ <b>${j}</b>.`,
      f: [['Số bit mượn', x], ['Subnet mask mới', Net.str(Net.mask(q))], ['Số host mỗi mạng', Net.hosts(q)], [`Địa chỉ mạng thứ ${j}`, Net.str(t.net)], [`Broadcast mạng thứ ${j}`, Net.str(t.bcast)]],
      h: [`2^x = ${k}, tìm x.`, `Prefix mới là /${q}, bước nhảy ${Net.size(q)}.`, `Mạng thứ ${j} bắt đầu ở (${j} − 1) × ${Net.size(q)}.`],
      s: `Mượn ${x} bit, prefix /${q}, bước nhảy ${Net.size(q)}. Mạng thứ ${j}: ${j - 1} × ${Net.size(q)} = ${t.net & 255}, broadcast ${t.net & 255} + ${Net.size(q)} − 1 = ${t.bcast & 255}.` };
  } },
};
{
  let kind = 'mix', T, hints = 0, used = false, solved = false;
  // Bỏ dấu chấm ngăn hàng nghìn (16.384), nhưng không đụng tới địa chỉ IP có 3 dấu chấm
  const norm = s => String(s).trim().replace(/^\d{1,3}(\.\d{3}){1,2}$/, x => x.replace(/\./g, '')).replace(/\s+/g, '').replace(/^\//, '').replace(/[.,]$/, '').toLowerCase();
  function hintFor(lab, val, ans, t) {
    if (norm(val) === '') return 'Chưa điền';
    if (/^Số host/.test(lab) && +norm(val) === +ans + 2) return 'Quên trừ 2 (mạng và broadcast)';
    if (t.i && Net.parse(ans) !== null) { const v = Net.parse(val); if (v === null) return 'Cần đủ 4 số, ví dụ 192.168.1.0';
      if (lab === 'Địa chỉ mạng' && v === t.i.first) return 'Đây là host đầu, mạng nhỏ hơn 1';
      if (lab === 'Địa chỉ mạng' && v === Net.net(t.i.net, 24)) return 'Đây là mạng /24, chưa xét bit mượn';
      if (lab === 'Địa chỉ mạng' && v === Net.net(t.i.ip, 24)) return 'Đây là mạng theo /24, hãy dùng prefix của đề';
      if (lab === 'Broadcast' && v === t.i.last) return 'Đây là host cuối, broadcast lớn hơn 1';
      if (lab === 'Broadcast' && v === t.i.bcast + 1) return 'Đây là mạng kế tiếp, bớt đi 1';
      if (lab === 'Host đầu' && v === t.i.net) return 'Đây là địa chỉ mạng, không gán cho máy';
      if (lab === 'Host cuối' && v === t.i.bcast) return 'Đây là broadcast, không gán cho máy'; }
    return 'Chưa đúng';
  }
  function next() {
    T = GEN[kind === 'mix' ? pick(Object.keys(GEN)) : kind].make(); hints = 0; used = false; solved = false;
    $('dr-g').innerHTML = `<div class="meta"><span>Đã giải đúng <b id="dr-n">${P.drill}</b> bài</span></div><p class="q">${T.q}</p><form id="dr-f" autocomplete="off"><div class="ans">${T.f.map(([l, , o], i) => `<label>${l}${o ? `<select id="df${i}"><option value="">Chọn</option>${o.map(x => `<option>${x}</option>`).join('')}</select>` : `<input id="df${i}" spellcheck="false" autocomplete="off">`}<small></small></label>`).join('')}</div>
      <div class="ctl"><button class="btn" id="dr-ok">Chấm</button><button class="btn ghost" type="button" id="dr-h">Gợi ý</button><button class="btn ghost" type="button" id="dr-s1">Xem lời giải</button><button class="btn ghost" type="button" id="dr-x">Bài khác</button></div></form><div id="dr-o" aria-live="polite"></div>`;
    $('dr-f').onsubmit = e => { e.preventDefault(); check(); };
    $('dr-h').onclick = () => { hints = Math.min(T.h.length, hints + 1); $('dr-o').innerHTML = `<div class="fb"><ol>${T.h.slice(0, hints).map(x => `<li>${x}</li>`).join('')}</ol></div>`; $('dr-h').disabled = hints === T.h.length; };
    $('dr-s1').onclick = () => { used = true; $('dr-o').innerHTML = `<div class="fb"><b>Lời giải.</b> ${T.s}</div>`; T.f.forEach(([, a], i) => { if (norm($('df' + i).value) !== norm(a)) $('df' + i).nextElementSibling.textContent = 'Đáp án: ' + a; }); };
    $('dr-x').onclick = next;
  }
  function check() {
    let good = 0;
    T.f.forEach(([l, a], i) => { const el = $('df' + i), ok = norm(el.value) === norm(a), lb = el.closest('label'); lb.className = ok ? 'ok' : 'bad'; lb.querySelector('small').textContent = ok ? 'Đúng' : hintFor(l, el.value, a, T); lb.querySelector('small').className = ok ? 'y-t' : 'n-t'; good += ok; });
    if (good === T.f.length) {
      if (!solved && !used) { P.drill++; save(); drawTodo(); $('dr-n').textContent = P.drill; } solved = true;
      $('dr-o').innerHTML = `<div class="fb"><b class="y">Đúng hết.</b> ${T.s}${used ? ' Bài này đã xem lời giải nên không cộng vào số bài đúng.' : ''}</div>`;
    } else $('dr-o').innerHTML = `<div class="fb">Đúng ${good} trên ${T.f.length} ô. Sửa các ô còn lại rồi chấm tiếp, hoặc xem gợi ý.</div>`;
  }
  seg($('dr-s'), [['mix', 'Trộn các dạng'], ...Object.entries(GEN).map(([k, g]) => [k, g.name])], 'mix', k => { kind = k; next(); });
  next();
}

// ===== Trắc nghiệm =====
document.querySelectorAll('[data-quiz]').forEach(box => {
  const c = +box.dataset.quiz; box.id = 'quiz-' + c;
  box.innerHTML = `<h2>Trắc nghiệm câu ${c}</h2><div class="game"></div>`;
  const g = box.querySelector('.game'); let list, i, right;
  const start = only => { list = shuffle(only || QUIZ.filter(q => q.c === c)); i = 0; right = 0; draw(); };
  const miss = () => QUIZ.filter(q => q.c === c && !P.quiz[q.id]);
  function draw() {
    if (i >= list.length) {
      const m = miss();
      g.innerHTML = `<p class="big">Đúng ${right} trên ${list.length}</p><p>${m.length ? `Còn ${m.length} câu bạn chưa trả lời đúng ở lần gần nhất.` : 'Bạn đã đúng tất cả các câu ở phần này.'}</p><div class="ctl">${m.length ? '<button class="btn" data-m>Làm lại câu sai</button>' : ''}<button class="btn ghost" data-r>Làm lại từ đầu</button></div>`;
      return;
    }
    const q = list[i];
    g.innerHTML = `<div class="meta"><span>Câu ${i + 1} trên ${list.length}</span><span>Đúng ${right}</span></div><p class="q">${q.q}</p><div class="opts">${shuffle(q.o.map((t, k) => [t, k])).map(([t, k]) => `<button data-k="${k}">${t}</button>`).join('')}</div><div class="fb" hidden aria-live="polite"></div>`;
  }
  g.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if ('r' in b.dataset) return start(); if ('m' in b.dataset) return start(miss()); if ('n' in b.dataset) { i++; return draw(); }
    const q = list[i], ok = b.dataset.k === '0'; right += ok; P.quiz[q.id] = ok ? 1 : 0; save(); drawTodo();
    g.querySelectorAll('[data-k]').forEach(x => { x.disabled = true; if (x.dataset.k === '0') x.classList.add('y'); else if (x === b) x.classList.add('n'); });
    const f = g.querySelector('.fb'); f.hidden = false;
    f.innerHTML = `<b class="${ok ? 'y' : 'n'}">${ok ? 'Đúng.' : 'Chưa đúng.'}</b> ${q.w}<div class="ctl"><button class="btn" data-n>${i + 1 < list.length ? 'Câu tiếp' : 'Xem kết quả'}</button></div>`; f.querySelector('button').focus({ preventScroll: true });
  };
  start();
});

// ===== Tự luận: viết trước, mở lời giải sau, tự chấm theo ý =====
function essays(box, list) {
  box.innerHTML = list.map(e => `<article class="es c${e.c}" data-e="${e.id}"><p class="src">${e.src}</p><p class="q">${e.t}</p><label>Bài làm hoặc dàn ý của bạn<textarea></textarea></label><button class="btn" data-open>Mở lời giải và tự chấm</button><div class="sol" hidden></div></article>`).join('');
  list.forEach(e => {
    const el = box.querySelector(`[data-e="${e.id}"]`), ta = el.querySelector('textarea'), sol = el.querySelector('.sol'), bt = el.querySelector('[data-open]');
    ta.value = P.text[e.id] || ''; ta.oninput = () => { P.text[e.id] = ta.value; save(); };
    const score = () => { const n = (P.rub[e.id] || []).length; sol.querySelector('.sc').textContent = `Bạn có ${n} trên ${e.k.length} ý chính. ${n === e.k.length ? 'Đủ ý.' : n >= 4 ? 'Đạt, xem lại ý còn thiếu.' : 'Chưa đạt, nên đọc lời giải rồi viết lại sau.'}`; };
    bt.onclick = () => {
      if (!sol.hidden) { sol.hidden = true; bt.textContent = 'Mở lời giải và tự chấm'; return; }
      sol.innerHTML = `<h4>Đánh dấu những ý bạn đã viết được</h4><ul class="rub">${e.k.map((k, i) => `<li><label><input type="checkbox" data-i="${i}" ${(P.rub[e.id] || []).includes(i) ? 'checked' : ''}><span>${k}</span></label></li>`).join('')}</ul><p class="sc" style="font-weight:600"></p><h4>Lời giải tham khảo</h4>${typeof e.a === 'function' ? e.a() : e.a}`;
      sol.onchange = () => { P.rub[e.id] = [...sol.querySelectorAll('.rub input:checked')].map(x => +x.dataset.i); save(); score(); drawTodo(); };
      sol.hidden = false; bt.textContent = 'Đóng lời giải'; score();
    };
  });
}
document.querySelectorAll('[data-essay]').forEach(box => {
  const c = +box.dataset.essay; box.id = 'essay-' + c;
  box.innerHTML = `<h2>${c === 5 ? 'Đề giữa kỳ: dựng mô hình và DHCP' : 'Tự luận: viết trước, xem sau'}</h2><p class="lead">Thử viết vài gạch đầu dòng trước khi mở lời giải. Tự nhớ lại giúp nhớ lâu hơn đọc lại.</p><div></div>`;
  essays(box.lastElementChild, ESSAY.filter(e => e.c === c));
  box.querySelectorAll('.es').forEach(el => { el.id = 'es-' + el.dataset.e; });
});

// ===== Video =====
document.querySelectorAll('[data-video]').forEach(box => {
  box.innerHTML = `<h2>Video nên xem thêm</h2><p class="lead">Mở trên YouTube. Đọc câu hỏi trước khi xem để biết cần tìm gì.</p><div class="vids">${VIDEOS[box.dataset.video].map(([id, t, ch, lang, len, q]) => `<a class="vid" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener"><i data-t="${len}"></i><b>${t}</b><small>${ch}. ${lang}</small><span>${q}</span></a>`).join('')}</div>`;
});

// ===== Mở rộng =====
{
  let k = 'star';
  const N = $('tp-n'), D = $('tp-d');
  function show(i) {
    const t = TOPO[k], [, cut, out, why] = i < 0 ? ['', [], [], ''] : t.try[i];
    N.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${t.lines.map((l, j) => `<line class="${cut.includes(j) ? 'cut' : ''}" x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}"/>`).join('')}</svg>` +
      Object.entries(t.pos).map(([id, [x, y]]) => `<div class="node ${i < 0 ? '' : out.includes(id) ? 'drop' : 'got'}" style="left:${x}%;top:${y}%">${ico(id === 'X' ? 'switch' : 'pc')}<br>${id === 'X' ? 'Switch' : 'Máy ' + id}</div>`).join('');
    $('tp-c').innerHTML = t.try.map((x, j) => `<button class="btn" data-i="${j}">${x[0]}</button>`).join('') + '<button class="btn ghost" data-i="-1">Khôi phục</button>';
    D.innerHTML = `<h3>${i < 0 ? t.name : 'Kết quả'}</h3><p>${i < 0 ? t.intro : why}</p><dl class="pc"><dt>Ưu điểm</dt><dd>${t.pro}</dd><dt>Nhược điểm</dt><dd>${t.con}</dd></dl>`;
  }
  $('tp-c').onclick = e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); };
  seg($('tp-s'), Object.entries(TOPO).map(([x, t]) => [x, t.name]), k, x => { k = x; show(-1); });
  show(-1);

  const opt = cur => PORTS.map(([n], i) => `<option value="${i}" ${i === cur ? 'selected' : ''}>${n}</option>`).join('');
  $('wr-a').innerHTML = opt(0); $('wr-b').innerHTML = opt(3);
  function wire() {
    const a = PORTS[+$('wr-a').value], b = PORTS[+$('wr-b').value], cross = a[1] === b[1], L = T568[cross ? 'A' : 'B'], R = T568.B, y = i => 34 + i * 26;
    const line = (x1, y1, x2, y2, c) => `<path d="M${x1} ${y1}C${x1 + 50} ${y1} ${x2 - 50} ${y2} ${x2} ${y2}" stroke="${c[1]}" stroke-width="6"/>${c[2] ? `<path d="M${x1} ${y1}C${x1 + 50} ${y1} ${x2 - 50} ${y2} ${x2} ${y2}" stroke="#fff" stroke-width="6" stroke-dasharray="7 7"/>` : ''}`;
    $('wr-r').innerHTML = `<p class="verd">${cross ? 'Cáp chéo' : 'Cáp thẳng'}</p><p>${a[0]} và ${b[0]} ${cross ? 'cùng nhóm: cả hai phát trên cùng cặp chân, nên phải bắt chéo để chân phát bên này nối với chân thu bên kia. Bấm một đầu chuẩn A, một đầu chuẩn B: chân 1 đổi với 3, chân 2 đổi với 6.' : 'khác nhóm: chân phát bên này đã trùng chân thu bên kia, nên nối thẳng. Bấm hai đầu cùng một chuẩn, thường là B.'}</p>
      <svg class="wires" viewBox="0 0 460 236" role="img" aria-label="Sơ đồ 8 dây, đầu trái chuẩn 568${cross ? 'A' : 'B'}, đầu phải chuẩn 568B"><g class="wt"><text x="150" y="14" text-anchor="end">${a[0]}, 568${cross ? 'A' : 'B'}</text><text x="310" y="14">${b[0]}, 568B</text>${L.map((w, i) => `<text x="150" y="${y(i) + 5}" text-anchor="end">${WC[w][0]} ${i + 1}</text>`).join('')}${R.map((w, i) => `<text x="310" y="${y(i) + 5}">${i + 1} ${WC[w][0]}</text>`).join('')}</g><g fill="none">${L.map((w, i) => line(158, y(i), 302, y(R.indexOf(w)), WC[w])).join('')}</g></svg>`;
  }
  $('wr-a').onchange = $('wr-b').onchange = wire; wire();
}

// ===== Luyện đề =====
{
  const box = $('ex-q');
  const by = ids => ids.map(id => ESSAY.find(e => e.id === id));
  const mixExam = () => {
    const one = c => pick(ESSAY.filter(e => e.c === c)), c4 = ESSAY.filter(e => e.c === 4);
    const a = pick(c4.filter(e => ['e4a', 'e4d', 'e4h', 'e4k'].includes(e.id))), b = pick(c4.filter(e => ['e4b', 'e4c', 'e4e', 'e4f', 'e4g', 'e4i'].includes(e.id)));
    box.innerHTML = '<p class="lead">Đề ghép ngẫu nhiên theo cấu trúc mới: câu 1 lý thuyết, câu 2 dịch vụ, câu 3 thiết bị, câu 4 gồm hai bài chia mạng con.</p><div class="ctl" style="margin:0 0 8px"><button class="btn ghost" id="ex-new">Ghép đề khác</button></div><div></div>';
    essays(box.lastElementChild, [one(1), one(2), one(3), a, b]); $('ex-new').onclick = mixExam;
  };
  seg($('ex-s'), [['mix', 'Đề thử theo cấu trúc mới'], ...EXAMS.map(([n], i) => ['' + i, 'Đề ' + n])], 'mix', k => {
    if (k === 'mix') return mixExam();
    box.innerHTML = '<p class="lead">Các câu của đề cũ, trong đó câu nhiều ý có thể được tách ra hoặc gộp với đề khác cùng dạng.</p><div></div>'; essays(box.lastElementChild, by(EXAMS[+k][1]));
  });
  mixExam();
  let left = 5400, end = 0, t = 0;
  const show = () => { $('tm').textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); };
  const halt = s => { clearInterval(t); t = 0; $('tm-go').textContent = s; };
  $('tm-go').onclick = () => {
    if (t) return halt('Tiếp tục');
    if (!left) left = 5400;
    end = Date.now() + left * 1000; $('tm-go').textContent = 'Tạm dừng';
    t = setInterval(() => { left = Math.max(0, Math.round((end - Date.now()) / 1000)); show(); if (!left) halt('Làm lại'); }, 500);
  };
  $('tm-re').onclick = () => { halt('Bấm giờ'); left = 5400; show(); };
}

$('reset').onclick = e => {
  if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = 'Bấm lần nữa để xoá hết tiến độ và bài viết'; return; }
  P = blank(); save(); location.hash = ''; location.reload();
};

// Nhãn cột cho bảng khi xem trên điện thoại
const labelCells = () => document.querySelectorAll('table.stack td:not([data-l])').forEach(c => { c.dataset.l = c.closest('table').rows[0].cells[c.cellIndex]?.textContent || ''; });
const labelMO = new MutationObserver(labelCells); labelMO.observe(document.body, { childList: true, subtree: true });
labelCells();
drawTodo();
route();
document.fonts?.ready.then(drawCable);
}
