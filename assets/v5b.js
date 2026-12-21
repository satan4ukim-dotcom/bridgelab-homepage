/* 첫 화면 비교안: 자료 도해. 획 하나가 자료 한 건입니다(국가 R&D 과제는 100건). */
(() => {
'use strict';
const fig = document.querySelector('.plate'); if (!fig) return;
const cv = fig.querySelector('canvas'), svg = fig.querySelector('svg'), tip = fig.querySelector('.plate__tip'),
  back = fig.querySelector('.plate__back'), menu = [...document.querySelectorAll('.menu a')],
  KEYS = menu.map(a => a.dataset.key), src = [...fig.querySelectorAll('[data-note]')],
  still = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width: 1000px)');
const C = {ink:'#0B1D3A', ink2:'#4A6A92', ink3:'#9DB2C9', none:'#D3DBE2', teal:'#00A6A6', teal2:'#007A7A', teal3:'#004F52', line:'#D6DDE3'};
const PAL = [C.ink, C.ink2, C.ink3, C.none, C.teal, C.teal2, C.teal3];
const num = n => n.toLocaleString('ko-KR'), sum = a => a.reduce((x, y) => x + y, 0);
let D, names, W = 0, H = 0, active = null, raf = 0, last = 0;
const sets = {};

const utc = s => { const [y, m, d] = s.split('.').map(Number); return Date.UTC(y, m - 1, d); };
const addDay = (n, from = D.base) => new Date(utc(from) + n * 864e5).toISOString().slice(0, 10).replace(/-/g, '.');

/* ── 배치: 함께 보기(big 없음)와 펼쳐 보기. 획은 [x, y, 너비, 높이, 색] ── */
const TOP = 52, DOWN = 104, FOOT = 24, YEAR = 370;
let UP = 302;
/* k열로 쌓습니다. dir이 -1이면 기준선 위로, 1이면 아래로 쌓습니다. */
const pile = (out, n, x, k, px, py, y0, dir, col, from) => {
  const mw = px > 2 ? px - 1 : 1.45, mh = py > 2 ? py - 1 : 1.45;
  for (let i = from; i < from + n; i++) { const r = Math.floor(i / k);
    out.push([x + (i % k) * px, dir < 0 ? y0 - (r + 1) * py : y0 + r * py + 1, mw, mh, col]); }
  return from + n;
};

/* 열의 왼쪽 좌표: 첫 열은 왼쪽 끝, 마지막 열은 오른쪽 끝에 맞춥니다. */
const cols = (x, w, n, bar) => i => Math.round(x + i * (w - bar) / (n - 1));
const nearest = (q, n, x) => Math.max(0, Math.min(n - 1, Math.round((x - q.bar / 2) / ((W - q.bar) / (n - 1)))));

const LAY = {
  policy(x, w, y0, big) {
    const P = D.policy, out = [], seen = {}, lastDay = P.d[P.d.length - 1];
    if (!big) {
      const n = Math.floor(lastDay / 7) + 1, cw = Math.floor((w + 2) / n);
      const X = cols(x, w, n, cw - 2);
      P.d.forEach(d => { const k = Math.floor(d / 7), j = seen[k] = (seen[k] || 0) + 1; out.push([X(k), y0 - j * 4, cw - 2, 2, 0]); });
      return {out, cw, n};
    }
    const days = lastDay + 1, cw = Math.floor((w - 190) / days), ox = x + w - cw * days, rh = big.rh, y = i => big.top + (i + 1) * rh, most = {};
    P.d.forEach((d, i) => { const k = d + '|' + P.o[i]; most[k] = (most[k] || 0) + 1; });
    P.d.forEach((d, i) => { const o = P.o[i], k = d + '|' + o, j = seen[k] = (seen[k] || 0) + 1, py = Math.min(4, (rh - 5) / most[k]);
      out.push([ox + d * cw, y(o) - j * py, cw - 1, Math.min(2.5, py * .7), o === P.orgs.length - 1 ? 1 : 0]); });
    return {out, cw, ox, y, days};
  },
  programs(x, w, y0, big) {
    const P = D.programs, n = P.e.length, p = w / n, s = big ? big.s : DOWN / YEAR, lw = big ? 1 : Math.max(.5, p * .62), out = [];
    P.e.forEach((e, i) => {
      const a = P.s[i] == null ? 0 : Math.min(YEAR, Math.max(0, -P.s[i])) * s, z = Math.max(1, Math.min(YEAR + 6, e) * s);
      out.push([x + i * p, y0 + 1, lw, a, 0], [x + i * p, y0 - z, lw, z, 4]);
    });
    return {out, p, s};
  },
  funds(x, w, y0, big) {
    const F = D.funds, cw = Math.floor(w / F.cols.length), px = big ? 5 : 2, py = big ? 4 : 2, k = Math.floor((cw - (big ? 14 : 2)) / px), out = [], bar = k * px - 1, X = cols(x, w, F.cols.length, bar);
    F.m.forEach((m, i) => { let j = 0; m.forEach((c, b) => { j = pile(out, c, X(i), k, px, py, y0, -1, b, j); }); });
    F.x.forEach((m, i) => { pile(out, sum(m), X(i), k, px, py, y0 + 1, 1, 2, 0); });
    return {out, X, bar, k, px, py};
  },
  bm(x, w, y0, big) {                                                      /* 업종마다 한 줄, 사례마다 획 하나 */
    const V = D.bm.n, n = V.length, out = [], half = Math.ceil(n / 2), rh = big ? big.rh : 15, gap = 56, colW = (w - gap) / 2, g = big ? 164 : 78, k = V[0],
      px = Math.floor(((big ? colW : w) - g) / k), X = i => big && i >= half ? x + colW + gap : x, y = i => big ? big.top + (i % half + 1) * rh : y0 - (n - 1 - i) * rh - 3;
    V.forEach((c, i) => { for (let j = 0; j < c; j++) out.push(big ? [X(i) + g + j * px, y(i) - 22, px - 2, 16, 0] : [x + g + j * px, y(i) - 9, px / 2, 8, 0]); });
    return {out, X, y, g, colW};
  },
  partnership(x, w, y0, big) {
    const R = D.rnd, cw = Math.floor(w / R.years.length), px = big ? 5 : 2, py = big ? 5 : 2, k = Math.floor((cw - (big ? 8 : 2)) / px), out = [], bar = k * px - 1, X = cols(x, w, R.years.length, bar);
    R.m.forEach((m, i) => { let u = 0, d = 0;
      m.forEach((c, b) => { c = Math.round(c / 100); if (b < 3) u = pile(out, c, X(i), k, px, py, y0, -1, b, u); else d = pile(out, c, X(i), k, px, py, y0 + 1, 1, b + 1, d); }); });
    return {out, X, bar, k, px, py};
  }
};

/* ── 글자와 눈금(SVG) ── */
const esc = s => String(s).replace(/[&<>]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;'}[c]));
const T = (x, y, s, o = '') => `<text x="${x}" y="${y}" ${o}>${esc(s)}</text>`;
const L = (x1, y1, x2, y2, c = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}"/>`;
const E = 'text-anchor="end"', M = 'text-anchor="middle"';
const legend = list => list.map(([c, t]) => `<g class="lg"><rect y="8" width="9" height="9" fill="${c}"/>${T(14, 17, t, 'class="k"')}</g>`).join('');
const placeLegends = () => svg.querySelectorAll('.v').forEach(v => { let x = W; [...v.querySelectorAll('.lg')].reverse().forEach(g => { x -= g.lastChild.getComputedTextLength() + 14; g.setAttribute('transform', `translate(${Math.round(x)} 0)`); x -= 18; }); });
const head = (t, d, k) => T(0, 17, t, 'class="h"') + T(0, 38, d, 'class="d"') + legend(k);
const group = (k, s) => `<g class="v" data-v="${k}">${s}</g>`;

function build() {
  W = Math.floor(fig.clientWidth);
  const per = Math.floor((Math.floor(Math.floor((W - 96) / 5) / D.funds.cols.length) - 2) / 2);
  UP = Math.max(302, Math.ceil(Math.max(...D.funds.m.map(sum)) / per) * 2 + 6); H = TOP + UP + DOWN + FOOT;
  const y0 = TOP + UP, yp = TOP + 204, yr = y0 - 22, B = H - FOOT, yb = H - 7, gap = 24, dpr = Math.min(3, window.devicePixelRatio || 1), colW = (W - gap * 4) / 5,
    cx = i => Math.round(i * (colW + gap)), cw = Math.floor(colW), P = D.programs, F = D.funds, R = D.rnd, O = D.policy, top = 62;
  cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
  const ov = {}, de = {
    policy: LAY.policy(0, W, y0, {top, rh: Math.floor((B - top) / O.orgs.length)}), programs: LAY.programs(0, W, yp, {s: .53}),
    funds: LAY.funds(0, W, y0, {}), bm: LAY.bm(0, W, y0, {top: top - 4, rh: Math.floor((B - top) / Math.ceil(D.bm.n.length / 2))}), partnership: LAY.partnership(0, W, yr, {})
  };
  KEYS.forEach((k, i) => { ov[k] = LAY[k](cx(i), cw, y0); });
  let s, out = '';
  const reach = (k, i, px, dir) => { let y = y0; ov[k].out.forEach(m => { if (m[0] < cx(i) + px) y = dir < 0 ? Math.min(y, m[1]) : Math.max(y, m[1] + m[3]); }); return dir < 0 ? y - 8 : y + 16; };

  /* 함께 보기 */
  const cap = [['주별 정책 자료', '획 1개 = 자료 1건'], ['공고별 접수 기간, 마감순', '세로선 1개 = 공고 1건'], ['결성 연도별 투자조합', '획 1개 = 조합 1개'], ['업종별 BM 사례', '획 1개 = 사례 1건'], ['연도별 국가 R&D 과제', '획 1개 = 과제 100건']];
  s = L(0, y0 + .5, W, y0 + .5, 'datum');
  KEYS.forEach((k, i) => { s += T(cx(i), 14, cap[i][0], 'class="c"') + T(cx(i), 31, cap[i][1]); });
  s += T(cx(0), yb, O.from) + T(cx(0) + cw, yb, O.to, E);
  s += T(cx(1), y0 - 14, '남은 기간') + T(cx(1), B - 4, '지난 기간') + T(cx(1), yb, addDay(P.e[0]) + ' 마감') + T(cx(1) + cw, yb, addDay(P.e[P.e.length - 1]), E);
  s += T(cx(2), reach('funds', 2, 40, -1), '청산 전') + T(ov.funds.X(7) + 2, y0 + 20, '청산') + T(cx(2), yb, '2015 이전') + T(ov.funds.X(D.funds.cols.length - 2) + ov.funds.bar, yb, D.funds.cols[D.funds.cols.length - 2], E);
  D.bm.short.forEach((c, i) => { s += T(cx(3), ov.bm.y(i), c, 'class="t"'); });
  s += T(cx(3), yb, `업종 ${D.bm.n.length}개, 사례가 많은 순`);
  s += T(cx(4), reach('partnership', 4, 74, -1), '대학·연구기관') + T(cx(4), reach('partnership', 4, 26, 1), '기업') + T(cx(4), yb, '2010') + T(cx(4) + cw, yb, D.rnd.years[D.rnd.years.length - 1], E);
  out += group('all', s);

  /* 정책동향 */
  let q = de.policy;
  s = head('정책 자료 발표일과 발표 기관', `획 1개는 자료 1건을 의미합니다. ${O.from}부터 ${O.to}까지 발표된 자료 ${num(O.d.length)}건입니다.`, []);
  for (let d = 0; d < q.days; d++) { const t = addDay(d, O.from); if (t.endsWith('.01')) { const x = q.ox + d * q.cw - 1; s += L(x, top, x, B, 'grid') + T(x + 4, yb, t.slice(0, 7)); } }
  O.orgs.forEach((o, i) => { s += L(0, q.y(i), W, q.y(i), 'guide') + T(0, q.y(i) - 10, o, 'class="c"') + T(q.ox - 16, q.y(i) - 10, num(O.o.filter(v => v === i).length), E + ' class="n"'); });
  out += group('policy', s);

  /* 정부지원사업 */
  q = de.programs;
  s = head(`마감 전 공고 ${num(P.e.length)}건의 접수 기간`, `세로선 1개는 공고 1건을 의미하며, 왼쪽부터 마감이 빠른 순으로 표시했습니다. 7일 이내에 마감하는 공고는 ${num(P.e.filter(e => e <= 7).length)}건입니다.`, [[C.teal, '남은 기간'], [C.ink, '지난 기간']]);
  [300, 200, 100, -100, -200, -300].forEach(d => { const y = yp - d * q.s; s += L(0, y, W, y, 'grid') + T(0, y - 5, Math.abs(d) + (d > 0 ? '일 남음' : '일 지남')); });
  s += L(0, yp + .5, W, yp + .5, 'datum') + T(0, yp - 14, D.base, 'class="c"');
  let a = 0;
  /* 마감 시기: 이달 말일 전날까지, 이달 말일, 다음 달, 그 뒤 (build_home_b.py의 ends와 같은 규칙) */
  const [by, bm, bd] = D.base.split('.').map(Number), ml = new Date(by, bm, 0).getDate(), k = ml - bd, m = k + new Date(by, bm + 1, 0).getDate(),
    ym = i => { const t = new Date(by, bm - 1 + i, 1); return t.getFullYear() + '.' + String(t.getMonth() + 1).padStart(2, '0'); };
  const last = P.e.filter(e => e === k).length * q.p, G = last < 130 ? [[`${ym(0)} 마감`, e => e <= k]] : [[`${ym(0)}.${ml - 1}까지`, e => e < k], [`${ym(0)}.${ml} 마감`, e => e === k]];
  let end = 0;
  [...G, [W < 1080 ? ym(1) : `${ym(1)} 마감`, e => e > k && e <= m], [`${ym(2)} 이후`, e => e > m]].forEach(([t, f]) => {
    const n = P.e.filter(f).length, x1 = a * q.p, x2 = (a + n) * q.p, lab = `${t} ${num(n)}건`, lw = lab.length * 7.6; a += n;
    if (!n) return;
    const fin = a === P.e.length, from = fin ? W - lw : (x1 + x2 - lw) / 2;
    s += `<path class="br" d="M${Math.round(x1) + 1} ${B + 1}v4H${Math.round(x2) - 3}v-4"/>`;
    /* 앞 글자나 마지막 구간의 글자와 겹치면 글자를 적지 않습니다. 건수는 아래 표에 있습니다. */
    if (from >= end && (fin || from + lw < W - 130)) { s += T(fin ? W : (x1 + x2) / 2, yb + 5, lab, (fin ? E : M) + ' class="c"'); end = from + lw + 8; }
  });
  out += group('programs', s);

  /* 투자조합 */
  q = de.funds;
  s = head('투자조합의 결성 연도와 규모', `획 1개는 조합 1개를 의미합니다. 기준선 위는 청산 전인 ${num(sum(F.m.map(sum)))}개, 아래는 청산했거나 청산 중인 ${num(sum(F.x.map(sum)))}개입니다.`, [[C.ink, F.bands[0]], [C.ink2, F.bands[1]], [C.ink3, F.bands[2]], [C.none, F.bands[3]]]);
  s += L(0, y0 + .5, W, y0 + .5, 'datum');
  F.cols.forEach((c, i) => { const n = sum(F.m[i]), z = sum(F.x[i]), x = q.X(i) + q.bar / 2;
    s += T(x, yb, c.replace('년', ''), M + ' class="c"') + T(x, y0 - Math.ceil(n / q.k) * q.py - 7, num(n), M + ' class="n"') + (z ? T(x, y0 + Math.ceil(z / q.k) * q.py + 18, num(z), M) : ''); });
  out += group('funds', s);

  /* BM */
  q = de.bm;
  s = head(`업종별 BM 사례 ${num(sum(D.bm.n))}건`, `획 1개는 사례 1건을 의미합니다. 기업이 수익 구조를 구성하거나 전환한 과정을 업종 ${D.bm.n.length}개로 구분했습니다.`, []);
  D.bm.names.forEach((c, i) => { const x = q.X(i), y = q.y(i); s += L(x, y, x + q.colW, y, 'guide') + T(x, y - 9, c, 'class="c"') + T(x + q.g - 16, y - 9, num(D.bm.n[i]), E + ' class="n"'); });
  out += group('bm', s);

  /* 기술사업화 협력 */
  q = de.partnership;
  s = head('국가 R&D 과제 수행기관', '획 1개는 과제 100건을 의미합니다. 기준선 위는 대학과 연구기관, 아래는 기업이 수행한 과제입니다.', R.orgs.map((o, i) => [PAL[i < 3 ? i : i + 1], o]));
  s += L(0, yr + .5, W, yr + .5, 'datum');
  const cells = m => Math.ceil(sum(m.map(c => Math.round(c / 100))) / q.k) * q.py;
  R.years.forEach((c, i) => { const x = q.X(i) + q.bar / 2, u = R.m[i].slice(0, 3), d = R.m[i].slice(3);
    s += T(x, yb, c, M + ' class="c"') + T(x, yr - cells(u) - 7, num(sum(u)), M + ' class="n"') + T(x, yr + cells(d) + 18, num(sum(d)), M + ' class="n"'); });
  out += group('partnership', s);

  svg.innerHTML = out + '<rect class="cur" width="0" height="0"/>'; placeLegends();
  KEYS.forEach(k => { sets[k] = {a: ov[k].out, b: de[k].out, q: de[k], t: 0, o: 1}; });
  text(); frame(true);
}

/* ── 그리기: 함께 보기의 획이 같은 자료의 펼친 자리로 옮겨 갑니다 ── */
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2;
function draw() {
  const g = cv.getContext('2d'), r = cv.width / W;
  g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
  for (const k of KEYS) {
    const S = sets[k], e = ease(S.t); if (S.o < .01) continue;
    g.globalAlpha = S.o; let c = -1;
    for (let i = 0; i < S.a.length; i++) {
      const a = S.a[i], b = S.b[i], col = e < .5 ? a[4] : b[4];
      if (col !== c) g.fillStyle = PAL[c = col];
      g.fillRect(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e, a[3] + (b[3] - a[3]) * e);
    }
  }
  g.globalAlpha = 1;
}
function frame(now) {
  raf = 0; let more = false; const jump = now === true || still.matches, dt = jump ? 1e5 : Math.min(40, last ? now - last : 16); last = now;
  const go = (v, to, up, dn) => to > v ? Math.min(to, v + dt / up) : Math.max(to, v - dt / dn);
  for (const k of KEYS) { const S = sets[k], t = active === k ? 1 : 0, o = !active || active === k ? 1 : 0;
    if (S.t !== t || S.o !== o) { S.t = S.o < .01 && !t ? 0 : go(S.t, t, 620, 420); S.o = go(S.o, o, 260, 160); more = true; } }
  draw(); if (more && !jump) raf = requestAnimationFrame(frame); else last = 0;
}
function text() {
  svg.querySelectorAll('.v').forEach(v => v.classList.toggle('on', v.dataset.v === (active || 'all')));
  src.forEach(p => { p.hidden = p.dataset.note !== (active || 'all'); });
  back.hidden = !active; menu.forEach(a => a.classList.toggle('on', a.dataset.key === active)); fig.classList.toggle('all', !active);
}
function show(k) {
  if (narrow.matches || !D || k === active) return;
  active = k; unmark(); text();
  if (k === 'policy' || k === 'programs') getNames();
  if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
}

/* ── 한 건씩 확인하기 ── */
const getNames = () => { if (names) return; names = {}; fetch('assets/data/home_b_names.json').then(r => r.json()).then(j => { names = j; }).catch(() => {}); };
const mark = (x, y, w, h) => { const c = svg.querySelector('.cur'); Object.entries({x, y, width: w, height: h}).forEach(a => c.setAttribute(...a)); };
const unmark = () => { tip.hidden = true; if (svg.querySelector('.cur')) mark(0, 0, 0, 0); };
function probe(ev) {
  unmark(); if (!active || ev.pointerType === 'touch') return;
  const b = cv.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top, q = sets[active].q; let at = x, r;
  if (y < 48 || y > H - FOOT) return;
  if (active === 'programs') { const i = Math.min(D.programs.e.length - 1, Math.max(0, Math.floor(x / q.p))), v = names && names.programs && names.programs[i]; if (!v) return;
    at = i * q.p; const u = sets.programs.b[i * 2], o = sets.programs.b[i * 2 + 1]; mark(at - .5, o[1], 2, o[3] + u[3] + 1); r = [v[0], v[1], `${D.programs.s[i] == null ? '시작일 미기재' : addDay(D.programs.s[i])} ~ ${addDay(D.programs.e[i])}`]; }
  if (active === 'policy') { let best = 8, j = -1; if (!names || !names.policy) return;
    sets.policy.b.forEach((m, i) => { const d = Math.hypot(Math.max(0, m[0] - x, x - m[0] - m[2]), Math.max(0, m[1] - y, y - m[1] - m[3])); if (d < best) { best = d; j = i; } });
    if (j < 0) return; const m = sets.policy.b[j]; at = m[0]; mark(m[0] - 1, m[1] - 1, m[2] + 2, m[3] + 2); r = [names.policy[j][0], names.policy[j][1], addDay(D.policy.d[j], D.policy.from)]; }
  if (active === 'funds') { const F = D.funds, i = nearest(q, F.cols.length, x), c = F.cols[i]; at = q.X(i) + q.bar / 2;
    r = [/^\d{4}$/.test(c) ? c + '년 결성' : c === '결성일 없음' ? '공시에 결성일이 없는 조합' : c + ' 결성', ...F.bands.map((t, j) => `${t} ${num(F.m[i][j] + F.x[i][j])}개`), `이 가운데 청산(진행 포함) ${num(sum(F.x[i]))}개`]; }
  if (active === 'partnership') { const R = D.rnd, i = nearest(q, R.years.length, x); at = q.X(i) + q.bar / 2; r = [R.years[i] + '년', ...R.orgs.map((t, j) => `${t} ${num(R.m[i][j])}건`)]; }
  if (!r) return;
  tip.innerHTML = r.map((t, i) => i ? `<span>${esc(t)}</span>` : `<b>${esc(t)}</b>`).join(''); tip.hidden = false;
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  tip.style.left = Math.round(Math.max(0, Math.min(W - tw, at > W / 2 ? at - tw - 44 : at + 44))) + 'px'; tip.style.top = Math.round(Math.max(48, Math.min(H - th - 30, y - th / 2))) + 'px';
}

/* ── 좁은 화면: 메뉴마다 같은 자료를 한 줄 도해로 단순화 ── */
function strips() {
  const year = (m, f) => m.map(v => sum(f(v)));
  menu.forEach(a => {
    const c = a.querySelector('canvas'), k = a.dataset.key; c.width = c.height = 0;
    const w = c.clientWidth, h = c.clientHeight, r = Math.min(3, window.devicePixelRatio || 1); if (!w) return;
    c.width = w * r; c.height = h * r; const g = c.getContext('2d'); g.scale(r, r);
    const bars = (u, d, y0, cu, cd) => { const mx = Math.max(...u), cw = w / u.length;
      u.forEach((v, i) => { g.fillStyle = cu; g.fillRect(i * cw, y0 - v / mx * y0, cw - 2, v / mx * y0); if (d) { g.fillStyle = cd; g.fillRect(i * cw, y0 + 1, cw - 2, d[i] / mx * y0); } });
      g.fillStyle = C.ink; g.fillRect(0, y0, w, 1); };
    if (k === 'policy') { const v = Array(Math.floor(D.policy.d[D.policy.d.length - 1] / 7) + 1).fill(0); D.policy.d.forEach(d => v[Math.floor(d / 7)]++); bars(v, null, h - 1, C.ink); }
    if (k === 'programs') { const P = D.programs, p = w / P.e.length, y0 = h / 2, s = y0 / (YEAR + 6);
      P.e.forEach((e, i) => { if (P.s[i] != null) { g.fillStyle = C.ink; g.fillRect(i * p, y0, p, Math.min(YEAR, Math.max(0, -P.s[i])) * s); } const z = Math.max(1, Math.min(YEAR + 6, e) * s); g.fillStyle = C.teal; g.fillRect(i * p, y0 - z, p, z); }); }
    if (k === 'funds') bars(D.funds.m.map(sum), D.funds.x.map(sum), h * .8, C.ink, C.ink3);
    if (k === 'bm') bars(D.bm.n, null, h - 1, C.ink);
    if (k === 'partnership') bars(year(D.rnd.m, m => m.slice(0, 3)), year(D.rnd.m, m => m.slice(3)), h * .7, C.ink, C.teal);
  });
}

const layout = () => { if (narrow.matches) { active = null; W = 0; text(); strips(); } else build(); };
fetch('assets/data/home_b.json').then(r => r.json()).then(d => {
  D = d; layout(); if (document.fonts) document.fonts.ready.then(placeLegends);
  let tm = 0, wait = 0, seen = 0; const hero = document.querySelector('.hb'), later = (k, ms) => { clearTimeout(tm); tm = setTimeout(() => show(k), ms); };
  menu.forEach(a => {
    a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') later(a.dataset.key, 90); });
    a.addEventListener('pointerleave', () => clearTimeout(tm));
    a.addEventListener('focus', () => { if (a.matches(':focus-visible')) show(a.dataset.key); });
  });
  hero.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') later(null, 250); });
  hero.addEventListener('pointerenter', () => clearTimeout(tm));
  hero.addEventListener('focusout', e => { if (e.relatedTarget && !hero.contains(e.relatedTarget)) show(null); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') show(null); });
  back.addEventListener('click', () => show(null));
  cv.addEventListener('click', e => { if (!active) show(KEYS[Math.min(4, Math.floor((e.clientX - cv.getBoundingClientRect().left) / W * 5))]); });
  cv.addEventListener('pointermove', probe); cv.addEventListener('pointerleave', unmark);
  new ResizeObserver(([x]) => { const w = Math.floor(x.contentRect.width); if (w === seen) return; const first = !seen; seen = w; if (first) return; clearTimeout(wait); wait = setTimeout(layout, 80); }).observe(fig.parentNode);
}).catch(() => fig.classList.add('fail'));
})();
