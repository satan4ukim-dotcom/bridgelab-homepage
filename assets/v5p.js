/* 메뉴 다섯 화면의 자료 도해와 목록 화면의 날짜 분포. 점과 획은 모두 실제 자료에 대응합니다. 외부 라이브러리는 쓰지 않습니다. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ROOT = document.documentElement.dataset.root || '';
const C = {ink:'#0B1D3A', ink2:'#4A6A92', ink3:'#9DB2C9', none:'#DDE3E9', teal:'#00A6A6', teal3:'#004F52'};
const num = n => n.toLocaleString('ko-KR'), sum = a => a.reduce((x, y) => x + y, 0);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const utc = s => { const [y, m, d] = s.split('.').map(Number); return Date.UTC(y, m - 1, d); };
const day = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
const plus = (a, n) => new Date(utc(a) + n * 864e5).toISOString().slice(0, 10).replace(/-/g, '.');
const T = (x, y, s, o = '') => `<text x="${x}" y="${y}" ${o}>${esc(s)}</text>`;
const L = (x1, y1, x2, y2, c = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}"/>`;
const E = 'text-anchor="end"', M = 'text-anchor="middle"';
const getJSON = n => fetch(ROOT + 'assets/data/' + n + '.json').then(r => { if (!r.ok) throw r.status; return r.json(); });
const feedRow = (u, d, t, o) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener"><time>${d}</time><b>${esc(t)}</b><span>${esc(o)}</span></a>` : `<a><time>${d}</time><b>${esc(t)}</b><span>${esc(o)}</span></a>`;

/* 도해에서 고른 자료의 목록(.pick)은 도해 바로 아래에 펼칩니다. 화면 밖에 생기면 제목과 앞의 몇 줄이 보일 만큼만 내립니다. */
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
const reveal = box => { const r = box.getBoundingClientRect(), hd = ($('.hd') || box).offsetHeight, over = r.top + Math.min(r.height, 300) - innerHeight + 16; if (over > 0) scrollBy({top: Math.min(over, r.top - hd - 16), behavior: calm()}); };
function fill(fig, on, title, basis, rows) {
  const box = $('.pick', fig); box.hidden = !on; $('.pick__s', fig).textContent = on ? `${title} ${basis}. 도해 아래에 목록을 표시했습니다.` : ''; if (!on) return;
  $('h3', box).textContent = title; $('.basis', box).textContent = basis; $('.feed', box).innerHTML = rows;
}

function paint(cv, W, H, marks, alpha) {
  const r = Math.min(3, window.devicePixelRatio || 1); cv.width = W * r; cv.height = H * r; cv.style.height = H + 'px';
  const g = cv.getContext('2d'); g.scale(r, r); let c = '';
  for (const m of marks) { if (m[4] !== c) g.fillStyle = c = m[4]; if (alpha) g.globalAlpha = m[4] === C.none ? 1 : alpha; g.fillRect(m[0], m[1], m[2], m[3]); }
}

/* 도해마다 자료 이름(src)과 그리는 방법(draw), 고른 뒤의 동작을 정의합니다. */
const PLATES = {
  /* 정책동향: 주제 × 날짜 */
  policy: {
    src: 'feed_policy',
    init(D, S, fig) { const n = D.items.length; S.from = fig.dataset.from > D.items[n - 1].d ? fig.dataset.from : D.items[n - 1].d; S.to = D.items[0].d; S.rows = JSON.parse(fig.dataset.rows); S.sel = ''; },
    draw(D, S, W) {
      const days = day(S.from, S.to) + 1, slim = W < 700, g = slim ? 0 : 190, step = slim ? 7 : 1, n = Math.ceil(days / step), cw = Math.floor((W - g) / n), ox = W - cw * n,
        rh = slim ? 66 : 50, top = slim ? 22 : 26, room = rh - (slim ? 26 : 10), H = top + rh * S.rows.length + 24, m = [], btns = [];
      let s = '';
      for (let d = 1; d < days; d++) { const t = plus(S.from, d); if (t.endsWith('.01') && t.slice(5) !== '09.01') { const x = ox + d / step * cw; s += L(x, top, x, H - 24, 'grid'); } if (t.endsWith('.01')) s += T(ox + d / step * cw, H - 7, t.slice(0, 7)); }
      [['2026.09.01', '정부 예산안 발표'], ['2026.12.02', '국회 예산안 의결']].forEach(([d, t], i) => { const k = day(S.from, d); if (k < 0 || k >= days) return; const x = Math.round(ox + (k + .5) / step * cw) + .5; s += L(x, top - 6, x, slim ? top : top + rh, 'ev') + (slim ? L(x, top + 25, x, top + rh, 'ev') : '') + T(x + (i ? 4 : -4), top - 12, (slim ? '' : d + ' ') + t, 'class="evt halo" ' + (i ? E : '')); });
      S.rows.forEach((name, r) => {
        const y = top + (r + 1) * rh, all = D.items.map((x, i) => [x, i]).filter(([x]) => x.g.includes(name)), it = all.filter(([x]) => x.d >= S.from), c = {};
        it.forEach(([x]) => { const k = Math.floor(day(S.from, x.d) / step); c[k] = (c[k] || 0) + 1; });
        const py = Math.min(4, room / Math.max(...Object.values(c))), seen = {}, on = !S.sel || S.sel === name;
        it.reverse().forEach(([x, i]) => { const k = Math.floor(day(S.from, x.d) / step), j = seen[k] = (seen[k] || 0) + 1; m.push([ox + k * cw, y - j * py, cw - (cw > 3 ? 1 : .5), Math.max(1, py * .64), on ? C.ink : C.none, i]); });
        s += L(0, y, W, y);
        btns.push({x: 0, y: slim ? y - rh + 2 : y - 34, w: slim ? W : g - 22, h: slim ? 24 : 34, on: S.sel === name, html: `<b>${esc(name)}</b><span>${num(all.length)}</span>`, v: name});
      });
      return {H, m, s, btns, near: 7};
    },
    tip: (D, i) => [D.items[i].t, D.items[i].o, D.items[i].d],
    open: (D, i) => D.items[i].u,
    pick(D, S, v, fig) {
      S.sel = S.sel === v ? '' : v; const L2 = D.items.filter(x => x.g.includes(S.sel));
      fill(fig, S.sel, S.sel, `${num(L2.length)}건 가운데 최근 ${Math.min(12, L2.length)}건`, L2.slice(0, 12).map(x => feedRow(x.u, x.d, x.t, x.o)).join(''));
      $('.pick .more-row a', fig).href = 'list/index.html?g=' + encodeURIComponent(S.sel);
    }
  },

  /* 정부지원사업: 마감 달력 */
  programs: {
    src: 'p_programs',
    init(D, S, fig) {
      S.r = S.t = S.d = ''; S.show = 12; S.o = (new Date(utc(D.base)).getUTCDay() + 6) % 7; S.lim = 42 - S.o;  /* 기준일의 요일(월=0)만큼 첫 주를 비웁니다. 달력 6주 뒤는 달마다 묶습니다. */
      const sel = $$('select', fig); sel.forEach(s => s.addEventListener('change', () => { S[s.name] = s.value; S.show = 12; this.list(D, S, fig); fig.redraw(); }));
      $('.js-reset', fig).addEventListener('click', () => { S.r = S.t = S.d = ''; S.show = 12; sel.forEach(s => { s.value = ''; }); this.list(D, S, fig); fig.redraw(); });
      $('.js-days', fig).addEventListener('click', () => { S.show += 24; this.list(D, S, fig); });
      $('.js-jump', fig).addEventListener('click', e => { e.preventDefault(); const b = $('.pick', fig); b.scrollIntoView({behavior: calm()}); b.focus({preventScroll: true}); });
    },
    ok: (S, x) => (S.r === '' || x[4] === +S.r) && (S.t === '' || x[5] === +S.t),
    draw(D, S, W) {
      const side = W >= 900, slim = W < 700, cal = side ? W - 280 : W, m = [], btns = [], top = 24, mw = slim ? 3 : 4, px = slim ? 4 : 6, py = slim ? 5 : 7, mh = py - 2,
        u = slim ? cal / 7 : cal / 6.1, wd = [0, 1, 2, 3, 4, 5, 6].map(i => slim ? i * u : i < 6 ? i * u : 5.55 * u), ww = i => slim ? u : i < 5 ? u : u * .55, natl = D.reg.indexOf('전국'), blank = D.reg.length - 1,
        col = x => !this.ok(S, x) ? C.none : x[4] === natl ? C.teal : x[4] === blank ? C.ink3 : C.ink, by = {};
      D.items.forEach((x, i) => { const k = x[0] < S.lim ? x[0] : 'm' + plus(D.base, x[0]).slice(0, 7); (by[k] = by[k] || []).push(i); });
      let s = '', y = top;
      ['월', '화', '수', '목', '금', '토', '일'].forEach((t, i) => { s += T(Math.round(wd[i]), 13, t); });
      for (let w = 0; w < 6; w++) {
        let h = slim ? 46 : 60; const cells = [];
        for (let d = 0; d < 7; d++) { const k = w * 7 + d - S.o, a = by[k] || [], n = Math.max(1, Math.floor((ww(d) - (slim ? 5 : 22)) / px)); cells.push([k, a, n]); h = Math.max(h, 28 + Math.ceil(a.length / n) * py + 8); }
        s += L(0, y, cal, y, w ? '' : 'datum');
        cells.forEach(([k, a, n], d) => {
          const x = Math.round(wd[d]), date = plus(D.base, k), lab = ((k === 0 || w + d === 0) && !slim) || date.endsWith('.01') ? (slim ? +date.slice(5, 7) + '.1' : date.slice(5)) : date.slice(8), tight = slim || ww(d) < 82, live = a.filter(i => this.ok(S, D.items[i])).length;
          s += T(x, y + 18, lab, `class="${a.length ? 'k' : ''}"`); if (live) s += T(Math.round(x + ww(d) - (slim ? 5 : 22)), y + 18, num(live) + (tight ? '' : '건'), E + ' class="n"');
          a.forEach((i, j) => m.push([x + (j % n) * px, y + 28 + Math.floor(j / n) * py, mw, mh, col(D.items[i]), i]));
          if (a.length) btns.push({x: x - (slim ? 1 : 6), y: y + 1, w: ww(d) - (slim ? 1 : 9), h: h - 2, on: S.d === String(k), v: String(k), label: `${date} 마감 공고 ${live}건`});
        });
        y += h;
      }
      s += L(0, y, cal, y);
      const mon = Object.keys(by).filter(k => k[0] === 'm').sort(), sx = side ? W - 236 : 0, sy = side ? top : y + 30, rh = side ? Math.min(40, (y - top) / mon.length) : 28;
      s += T(sx, sy - 11, plus(D.base, S.lim).slice(0, 7) + ' 이후, 월별') + L(sx, sy, W, sy, 'datum');
      mon.forEach((k, r) => { const a = by[k], yy = sy + (r + 1) * rh, live = a.filter(i => this.ok(S, D.items[i])).length;
        s += T(sx, yy - rh / 2 + 4, k.slice(1), 'class="k"') + T(W, yy - rh / 2 + 4, num(live) + '건', E + ' class="n"') + L(sx, yy, W, yy);
        a.forEach((i, j) => m.push([sx + 64 + j * px, Math.round(yy - rh / 2 - mh / 2), mw, mh, col(D.items[i]), i]));
        btns.push({x: sx - (side ? 8 : 0), y: yy - rh + 1, w: W - sx + (side ? 8 : 0), h: rh - 2, on: S.d === k, v: k, label: `${k.slice(1)} 마감 공고 ${live}건`}); });
      return {H: Math.ceil(Math.max(y, sy + mon.length * rh)) + 2, m, s, btns, near: 3};
    },
    tip: (D, i) => { const x = D.items[i]; return [x[2], [x[3], D.reg[x[4]]].filter(Boolean).join(' · '), `${x[1] == null ? '시작일 미기재' : plus(D.base, x[1])} ~ ${plus(D.base, x[0])}`]; },
    pick(D, S, v, fig) { S.d = S.d === v ? '' : v; S.show = 12; this.list(D, S, fig); },
    list(D, S, fig) {
      const any = S.d || S.r !== '' || S.t !== '';
      const base = D.items.filter(x => this.ok(S, x)), hit = base.filter(x => !S.d || (S.d[0] === 'm' ? x[0] >= S.lim && plus(D.base, x[0]).startsWith(S.d.slice(1)) : x[0] === +S.d));
      $('.pl__n', fig).innerHTML = `${any ? '조건에 맞는' : '마감 전'} 공고 <b>${num(base.length)}건</b>`; $('.js-reset', fig).hidden = $('.js-jump', fig).hidden = !any;
      fill(fig, any, S.d ? (S.d[0] === 'm' ? S.d.slice(1) : plus(D.base, +S.d)) + ' 마감 공고' : '조건에 맞는 공고', `${num(hit.length)}건`,
        hit.slice(0, S.show).map(x => feedRow(x[6], plus(D.base, x[0]) + ' 마감', x[2], [x[3], D.reg[x[4]]].filter(Boolean).join(' · '))).join('') || '<p class="empty">조건에 맞는 공고가 없습니다. 지역이나 지원 유형을 「전체」로 변경하시기 바랍니다.</p>');
      $('.js-days', fig).hidden = hit.length <= S.show;
    }
  },

  /* 투자조합: 만기일 × 결성 규모 */
  funds: {
    src: 'p_funds',
    BANDS: [['500억 원 이상', 500, 1e9], ['100억~500억 원', 100, 500], ['10억~100억 원', 10, 100], ['10억 원 미만', 0, 10]],
    init(D, S) { S.sel = ''; },
    draw(D, S, W) {
      const slim = W < 700, l = slim ? 52 : 74, r = slim ? 0 : 214, top = 8, h = slim ? 320 : 440, bw = W - l - r, span = day(D.base, '2037.01.01'), X = d => l + d / span * bw, Y = z => top + h - Math.log10(Math.max(1, z)) / 4 * h,
        m = [], btns = [], B = this.BANDS, band = z => B.findIndex(b => z >= b[1] && z < b[2]), K = [C.ink, C.teal, C.ink3], cnt = B.map(() => [0, 0]), yr = {};
      let s = '';
      const order = [2, 1, 0], far = day(D.base, (+D.base.slice(0, 4) + 3) + D.base.slice(4));
      D.e.forEach((e, i) => { const b = band(D.z[i]); cnt[b][0]++; if (e > far) cnt[b][1]++; const y = plus(D.base, e).slice(0, 4); yr[y] = (yr[y] || 0) + 1; });
      order.forEach(k => D.e.forEach((e, i) => { if (D.k[i] !== k || e >= span) return; const b = band(D.z[i]), on = S.sel === '' || +S.sel === b; m.push([X(e) - 1, Y(D.z[i]) - 3, slim ? 1.2 : 1.8, slim ? 4 : 6, on ? K[k] : C.none, i]); }));
      if (S.sel !== '') m.sort((a, b) => (a[4] !== C.none) - (b[4] !== C.none));
      [[1e4, '1조'], [1e3, '1,000억'], [500, '500억'], [100, '100억'], [10, '10억'], [1, '1억']].forEach(([z, t]) => { const y = Math.round(Y(z)) + .5, main = z === 500 || z === 100 || z === 10; s += L(l, y, main || z === 1 ? W : l + bw, y, z === 1 ? 'datum' : main ? '' : 'grid') + T(0, y + 4, t, main ? 'class="k"' : ''); });
      const y0 = +D.base.slice(0, 4);
      for (let y = y0; y <= 2036; y++) { const a = y === y0 ? 0 : day(D.base, y + '.01.01'), z = day(D.base, (y + 1) + '.01.01'), x = Math.round(X(a)) + .5, c = (X(a) + X(z)) / 2; if (y > y0) s += L(x, top, x, top + h, 'grid');
        if (y > y0 && (!slim || y % 2)) s += T(c, top + h + 19, y, M + ' class="k"') + T(c, top + h + 36, num(yr[y] || 0) + (slim ? '' : '개'), M); }
      B.forEach((b, i) => { const a = Y(Math.min(1e4, b[2])), z = Y(Math.max(1, b[1]));
        if (!slim) btns.push({x: l + bw + 22, y: a + 2, w: r - 22, h: z - a - 4, on: S.sel === String(i), v: String(i), html: `<b>${b[0]}</b><span><em>${num(cnt[i][0])}개</em>, 3년 넘게 남은 조합 ${num(cnt[i][1])}개</span>`});
        else btns.push({x: (i % 2) * W / 2, y: top + h + 52 + (i >> 1) * 66, w: W / 2 - 10, h: 62, on: S.sel === String(i), v: String(i), html: `<b>${b[0]}</b><span><em>${num(cnt[i][0])}개</em></span><span>3년 넘게 남음 ${num(cnt[i][1])}개</span>`}); });
      return {H: top + h + (slim ? 190 : 44), m, s, btns, near: 6, alpha: S.sel === '' ? .62 : .8};
    },
    tip: (D, i) => [num(D.z[i]) + '억 원', ['벤처투자회사 등의 조합', '창업기획자의 조합', '개인투자조합'][D.k[i]], '만기 ' + plus(D.base, D.e[i])],
    pick(D, S, v) { S.sel = S.sel === v ? '' : v; }
  },

  /* BM: 업종 × 수익 구조를 만든 방식 */
  bm: {
    src: 'p_bm',
    init(D, S, fig) { S.i = 0; const s = $('select', fig); s.addEventListener('change', () => { S.i = +s.value; fig.redraw(); }); },
    draw(D, S, W) {
      const m = []; let s = ''; document.querySelector('.pl__ctl').hidden = W >= 900;
      if (W < 900) { const rh = 34, g = 116, v = D.m[S.i], p = Math.min(8, Math.floor((W - g - 34) / Math.max(...v)));
        D.way.forEach((w, c) => { const y = (c + 1) * rh; s += L(0, y, W, y) + T(0, y - 11, w, 'class="k"') + T(W, y - 11, v[c], E + ' class="n"'); for (let j = 0; j < v[c]; j++) m.push([g + j * p, y - 23, Math.max(1.5, p / 2.4), 14, C.ink, [S.i, c]]); });
        return {H: rh * D.way.length + 2, m, s, btns: [], near: 0}; }
      const g = 170, top = 34, rh = 25, cw = (W - g) / D.way.length, k = Math.floor((cw - 10) / 3), H = top + rh * D.ind.length + 2;
      D.way.forEach((w, c) => { const x = Math.round(g + c * cw); s += T(x, 13, w, 'class="k"') + T(x, 28, num(sum(D.m.map(r => r[c]))) + '건'); });
      s += T(0, 28, '업종') + T(g - 22, 28, '사례', E) + L(0, top + .5, W, top + .5, 'datum');
      D.ind.forEach((t, r) => { const y = top + (r + 1) * rh; s += L(0, y, W, y) + T(0, y - 8, t, 'class="k"') + T(g - 22, y - 8, D.n[r], E + ' class="n"');
        D.m[r].forEach((n, c) => { const x = Math.round(g + c * cw), two = n > k; for (let j = 0; j < n; j++) m.push([x + (j % k) * 3, two ? y - 20 + Math.floor(j / k) * 9 : y - 18, 1.5, two ? 7 : 12, C.ink, [r, c]]); }); });
      return {H, m, s, btns: [], cell(x, y) { const c = Math.floor((x - g) / cw), r = Math.floor((y - top) / rh); if (c < 0 || r < 0 || c >= D.way.length || r >= D.ind.length) return null; const cx = Math.round(g + c * cw);
        return {i: [r, c], box: `<rect x="0" y="${top + r * rh + 1}" width="${W}" height="${rh - 1}" fill="#00A6A6" opacity=".08"/><rect x="${cx - 5}" y="0" width="${cw - 3}" height="${H - 2}" fill="#00A6A6" opacity=".08"/>`}; }};
    },
    tip: (D, [r, c]) => [`${D.ind[r]} · ${D.way[c]} ${D.m[r][c]}건`, D.desc[c]]
  },

  /* 기술사업화 협력: 분야별 수행기관 */
  partnership: {
    src: 'p_partnership', U: 20, N: ['대학', '출연·국공립 연구소', '중소기업', '중견·대기업'],
    init() {},
    draw(D, S, W) {
      const slim = W < 700, g = slim ? 0 : 136, rg = slim ? 0 : 92, k = slim ? 4 : 2, q = v => Math.ceil(Math.round(v / this.U) / k), cl = Math.max(...D.rows.map(r => q(r[1] + r[2]))), cr = Math.max(...D.rows.map(r => q(r[3] + r[4]))), pad = slim ? 42 : 46,
        p = Math.floor((W - g - rg - pad * 2) / (cl + cr) * 4) / 4, x0 = g + pad + cl * p, rh = slim ? 40 : 25, top = 30, m = [], K = [C.ink, C.ink2, C.teal, C.teal3], H = top + rh * D.rows.length + 2;
      let s = T(x0 - 10, 13, slim ? '대학·연구기관' : '대학·연구기관 수행 과제', E + ' class="k"') + T(x0 + 10, 13, slim ? '기업' : '기업 수행 과제', 'class="k"') + (slim ? '' : T(W, 13, '기업 비중', E + ' class="k"')) + L(0, top - 8.5, W, top - 8.5, 'datum');
      D.rows.forEach((r, i) => { const y = top + (i + 1) * rh, up = r[1] + r[2], co = r[3] + r[4], yb = y - 19;
        s += L(0, y, W, y) + (slim ? T(0, y - 25, r[0], 'class="k"') + T(W, y - 25, '기업 ' + Math.round(co / (up + co) * 100) + '%', E) : T(0, y - 7, r[0], 'class="k"') + T(W, y - 7, Math.round(co / (up + co) * 100) + '%', E + ' class="n"'));
        const pile = (v, cs, dir) => { let j = 0; const tot = Math.round(sum(v) / this.U), a = Math.round(v[0] / this.U); for (; j < tot; j++) { const c = Math.floor(j / k); m.push([dir < 0 ? x0 - 2 - (c + 1) * p : x0 + 2 + c * p, yb + (j % k) * (16 / k), p > 2 ? p - 1 : p * .66, 16 / k - 1, j < a ? cs[0] : cs[1], i]); } return Math.ceil(tot / k) * p; };
        const wl = pile([r[1], r[2]], K, -1), wr = pile([r[3], r[4]], K.slice(2), 1);
        s += T(Math.round(x0 - 8 - wl), y - 7, num(up), E + (slim ? '' : ' class="n"')) + T(Math.round(x0 + 8 + wr), y - 7, num(co), slim ? '' : 'class="n"'); });
      s += L(x0 + .5, top - 8, x0 + .5, H - 2, 'datum');
      return {H, m, s, btns: [], cell(x, y) { const i = Math.floor((y - top) / rh); return i < 0 || i >= D.rows.length ? null : {i, box: `<rect x="0" y="${top + i * rh + 1}" width="${W}" height="${rh - 1}" fill="#00A6A6" opacity=".08"/>`}; }};
    },
    tip(D, i) { const r = D.rows[i]; return [r[0], ...this.N.map((t, j) => `${t} ${num(r[j + 1])}건`)]; }
  }
};
if (window.PLATES_MORE) Object.assign(PLATES, window.PLATES_MORE({$, $$, C, num, sum, T, L, E, M}));

$$('.pl[data-plate]').forEach(fig => {
  const P = PLATES[fig.dataset.plate], area = $('.pl__area', fig), cv = $('canvas', area), svg = $('svg', area), box = $('.pl__btns', area), tip = $('.pl__tip', area), S = {}; let D, R, W = 0;
  const redraw = () => {
    W = Math.floor(area.clientWidth); if (!W) return; hide(); R = P.draw(D, S, W); paint(cv, W, R.H, R.m, R.alpha);
    svg.setAttribute('viewBox', `0 0 ${W} ${R.H}`); svg.setAttribute('height', R.H); svg.innerHTML = '<g class="hl"></g>' + R.s + '<rect class="cur" width="0" height="0"/>';
    const old = [...box.children];
    R.btns.forEach((b, i) => { const e = old[i] || box.appendChild(document.createElement('button')); e.type = 'button'; e.dataset.v = b.v; e.setAttribute('aria-pressed', b.on); if (b.label) e.setAttribute('aria-label', b.label); if (b.html && e.innerHTML !== b.html) e.innerHTML = b.html;
      e.style.cssText = `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`; });
    old.slice(R.btns.length).forEach(e => e.remove());
  };
  fig.redraw = redraw;
  const cur = (m) => { const c = $('.cur', svg); if (c) Object.entries(m ? {x: m[0] - 1.5, y: m[1] - 1.5, width: m[2] + 3, height: m[3] + 3} : {x: 0, y: 0, width: 0, height: 0}).forEach(a => c.setAttribute(...a)); };
  const hide = () => { tip.hidden = true; cur(); const h = $('.hl', svg); if (h) h.innerHTML = ''; area.style.cursor = ''; };
  const find = e => { const b = area.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (R.cell) { const c = R.cell(x, y); return c && {x, y, ...c}; }
    let best = R.near || 0, h = null; for (const m of R.m) { const d = Math.hypot(Math.max(0, m[0] - x, x - m[0] - m[2]), Math.max(0, m[1] - y, y - m[1] - m[3])); if (d < best) { best = d; h = m; } } return h && {x, y, i: h[5], m: h}; };
  area.addEventListener('pointermove', e => { if (!R || e.pointerType === 'touch') return; hide(); const h = find(e); if (!h) return;
    if (h.box) $('.hl', svg).innerHTML = h.box; if (h.m) cur(h.m);
    if (h.box || h.m) { if (P.tip) { tip.innerHTML = P.tip(D, h.i).map((t, i) => i ? `<span>${esc(t)}</span>` : `<b>${esc(t)}</b>`).join(''); tip.hidden = false;
      const tw = tip.offsetWidth, th = tip.offsetHeight; tip.style.left = Math.max(0, Math.min(W - tw, h.x > W / 2 ? h.x - tw - 22 : h.x + 22)) + 'px'; tip.style.top = Math.max(0, Math.min(R.H - th, h.y - th / 2)) + 'px'; } if (P.open || P.at) area.style.cursor = 'pointer'; } });
  area.addEventListener('pointerleave', hide);
  area.addEventListener('click', e => { const b = e.target.closest('.pl__btns button'); if (b) { P.pick(D, S, b.dataset.v, fig); redraw(); const k = $('.pick', fig); if (k && !k.hidden) reveal(k); return; } const h = R && (P.open || P.at) && find(e); if (!h) return; if (P.at) { P.at(D, S, h.i); redraw(); } else window.open(P.open(D, h.i), '_blank', 'noopener'); });
  /* 「선택 지우기」: 고른 주제나 날짜만 풀고, 누른 자리로 돌아갑니다. */
  const un = $('.js-unpick', fig); if (un) un.addEventListener('click', () => { const b = $('[aria-pressed=true]', box), v = b && b.dataset.v; if (!v) { $('.js-reset', fig).click(); $('select', fig).focus(); return; }
    P.pick(D, S, v, fig); redraw(); const t = $$('button', box).find(x => x.dataset.v === v); if (t) { t.focus({preventScroll: true}); const r = t.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight) t.scrollIntoView({block: 'center', behavior: calm()}); } });
  getJSON(P.src).then(d => { D = d; P.init(D, S, fig); redraw(); fig.classList.add('ready'); let t = 0; new ResizeObserver(() => { if (Math.floor(area.clientWidth) === W) return; clearTimeout(t); t = setTimeout(redraw, 60); }).observe(area); }).catch(() => fig.classList.add('fail'));
});

/* BM 주요 사례: 처음에는 몇 건만 보이고 「더보기」로 펼칩니다. 스크립트가 꺼져 있으면 모두 보입니다. */
const cases = $('.cases');
if (cases) { const list = $$('.case', cases), more = $('.cases__more'), step = +cases.dataset.step; let shown = +cases.dataset.first;
  const show = () => { list.forEach((x, i) => { x.hidden = i >= shown; }); const rest = list.length - shown; more.hidden = rest <= 0; more.textContent = `더보기 (남은 ${num(rest)}건)`; };
  more.addEventListener('click', () => { const next = list[shown]; shown += step; show(); if (next) { next.tabIndex = -1; next.focus({preventScroll: true}); next.scrollIntoView({block: 'start', behavior: calm()}); } });
  show(); }

/* 협력기업·기관: 보고서 종류로 걸러 봅니다. */
const kinds = $('.kinds');
if (kinds) kinds.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const on = b.getAttribute('aria-pressed') !== 'true';
  $$('button', kinds).forEach(x => x.setAttribute('aria-pressed', on && x === b)); kinds.classList.toggle('sel', on);
  $$('.ptsec').forEach(s => { let c = 0; $$('.pt', s).forEach(p => { p.hidden = on && !p.dataset.t.split(' ').includes(b.dataset.t); c += !p.hidden; }); s.hidden = !c; const t = $('.basis', s); t.textContent = on ? `${t.dataset.total}곳 가운데 ${c}곳` : t.dataset.total + '곳'; }); });

/* 목록 화면: 지금 고른 자료가 나온 날짜. 획 하나가 자료 한 건입니다. */
const dens = $('.dens');
if (dens) { let L2 = [], all = []; const cv = $('canvas', dens), go = () => { const W = Math.floor(dens.clientWidth), H = 84; if (!W || !all.length) return;
    const from = all[all.length - 1].d, days = day(from, all[0].d) + 1, step = W / days < 4 ? 7 : 1, n = Math.ceil(days / step), cw = Math.floor(W / n), ox = W - cw * n, top = {}; all.forEach(x => { const k = Math.floor(day(from, x.d) / step); top[k] = (top[k] || 0) + 1; });
    const p = Math.min(5, 66 / Math.max(...Object.values(top))), m = [], put = (A, c) => { const s = {}; A.forEach(x => { const k = Math.floor(day(from, x.d) / step), j = s[k] = (s[k] || 0) + 1; m.push([ox + k * cw, 66 - j * p, cw - 1, Math.max(.8, p * .62), c]); }); };
    put(all, C.none); put(L2, C.ink); m.push([0, 66, W, 1, C.ink]); paint(cv, W, H, m);
    const g = cv.getContext('2d'); g.fillStyle = '#5B6473'; g.font = '12px "Pretendard Variable",Pretendard,sans-serif'; for (let d = 1; d < days; d++) { const t = plus(from, d); if (t.endsWith('.01')) g.fillText(t.slice(0, 7), ox + d / step * cw, 81); } };
  document.addEventListener('feed', e => { L2 = e.detail.list; all = e.detail.all; go(); }); new ResizeObserver(go).observe(dens); }
})();
// 2027년 통합공고: 처음 몇 건만 보이고 「더보기」를 누르면 나머지를 펼칩니다.
{ const box = document.getElementById('notices27'), btn = box && box.querySelector('.js-n27');
  if (btn) { const rest = [...box.querySelectorAll('.feed a')].slice(+box.dataset.first); rest.forEach(a => { a.hidden = true; }); btn.hidden = !rest.length;
    btn.addEventListener('click', () => { rest.forEach(a => { a.hidden = false; }); btn.hidden = true; if (rest[0]) rest[0].focus({preventScroll: true}); }); } }
// 최근 접수를 시작한 공고: 처음 몇 건만 보이고, 「더보기」를 누르면 쪽 번호로 넘깁니다.
{ const box = document.getElementById('latest'), list = box && box.querySelector('.feed[data-per]');
  if (list) { const all = [...list.querySelectorAll('a')], first = +list.dataset.first, per = +list.dataset.per, btn = box.querySelector('.js-recent'), nav = box.querySelector('.pager');
    const range = (a, b) => all.forEach((x, i) => { x.hidden = i < a || i >= b; });
    range(0, first); btn.hidden = all.length <= first;
    const open = p => { range((p - 1) * per, p * per); [...nav.children].forEach((b, i) => { if (i === p - 1) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); };
    btn.addEventListener('click', () => {
      for (let p = 1; p <= Math.ceil(all.length / per); p++) { const b = document.createElement('button'); b.type = 'button'; b.textContent = p; b.setAttribute('aria-label', p + '쪽');
        b.addEventListener('click', () => { open(p); box.scrollIntoView({block: 'start'}); b.focus({preventScroll: true}); }); nav.append(b); }
      nav.hidden = nav.children.length < 2; btn.hidden = true; open(1); if (all[0]) all[0].focus({preventScroll: true}); }); } }
// 서비스 안내가 화면보다 길면 아래 끝이 보일 때까지 함께 올라간 뒤에 멈춥니다(「서비스 직접 문의」가 화면 밖에 남지 않게 합니다).
{ const s = document.querySelector('.svc--on');
  if (s) { const fit = () => { s.style.top = ''; const cs = getComputedStyle(s), top = parseFloat(cs.top) || 0;
      if (cs.position === 'sticky' && s.offsetHeight + top + 16 > innerHeight) s.style.top = (innerHeight - s.offsetHeight - 16) + 'px'; };
    fit(); addEventListener('resize', fit); addEventListener('load', fit); } }
