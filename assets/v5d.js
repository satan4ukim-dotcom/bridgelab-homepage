/* 자료실(data/) 화면의 도해. v5p.js보다 먼저 읽으며, 그리는 도구는 v5p.js가 건네줍니다. 자료는 build/build_lab.py가 만듭니다. */
'use strict';
window.PLATES_MORE = ({$, $$, C, num, sum, T, L, E, M}) => {
const band = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#00A6A6" opacity=".08"/>`;
const won = v => v >= 1 ? (v >= 100 ? num(Math.round(v)) : +v.toFixed(v >= 10 ? 0 : 2)) + '억 원' : num(Math.round(v * 1e4)) + '만 원';
const onSelect = (fig, S, name, f) => { const s = $(`select[name=${name}]`, fig); S[name] = s.value; s.addEventListener('change', () => { S[name] = s.value; if (f) f(); fig.redraw(); }); };
const pct = v => v.toFixed(1) + '%';

return {
  /* 공고 접수 기간: 며칠이 필요하면 몇 건을 신청할 수 있는가 */
  'd-programs': {
    src: 'd_programs',
    init(D, S, fig) {
      const r = $('input[type=range]', fig); S.need = +r.value; onSelect(fig, S, 't'); onSelect(fig, S, 's');
      r.addEventListener('input', () => { S.need = +r.value; fig.redraw(); }); S.set = v => { r.value = S.need = v; }; S.fig = fig;
    },
    draw(D, S, W) {
      const v = Array(62).fill(0), slim = W < 700; D.d.forEach((a, t) => a.forEach((b, s) => { if ((S.t === '' || +S.t === t) && (S.s === '' || +S.s === s)) b.forEach((n, i) => { v[i] += n; }); }));
      const tot = sum(v), ok = sum(v.slice(S.need)), top = 46, h = slim ? 260 : 396, py = slim ? 2 : 3, mx = Math.max(...v, 1), u = [1, 2, 5, 10].find(k => mx / k * py <= h) || 10, gap = slim ? 8 : 22, cw = (W - gap) / 62, X = i => Math.round(i * cw + (i > 60 ? gap : 0)), bw = Math.floor(cw) - (slim ? 1 : 3), H = top + h + 40, base = top + h, m = [];
      let s = '', c = 0, med = 0; while (med < 61 && (c += v[med]) < tot / 2) med++;
      v.forEach((n, i) => { for (let j = 0; j < Math.round(n / u); j++) m.push([X(i), base - (j + 1) * py, bw, py - 1, i < S.need ? C.none : C.ink, i]); });
      s += L(0, base + .5, W, base + .5, 'datum');
      for (let i = 0; i < 60; i += slim ? 10 : 5) s += T(X(i) + bw / 2, base + 18, i + (i ? '' : '일'), (i ? M : '') + ' class="k"');
      s += T(W, base + 18, slim ? '61~' : '61일 이상', E + ' class="k"') + T(0, base + 35, '접수를 시작한 날부터 마감일까지');
      const x = X(S.need) - (slim ? 1 : 2) + .5, right = x > W * .56; s += L(x, 8, x, base, 'ev') + T(x + (right ? -9 : 9), 20, `${num(ok)}건, ${tot ? Math.round(ok / tot * 100) : 0}%`, 'class="b halo" ' + (right ? E : '')) + T(x + (right ? -9 : 9), 37, `접수 기간이 ${S.need}일 이상인 공고`, 'class="halo" ' + (right ? E : ''));
      $('.js-unit', S.fig).textContent = u; $('.js-need', S.fig).textContent = S.need + '일'; $('.pl__n', S.fig).innerHTML = `공고 <b>${num(tot)}건</b>, 접수 기간 중앙값 <b>${med}일</b>`;
      return {H, m, s, btns: [], cell(px, y) { let i = 61; while (i > 0 && px < X(i) - 1) i--; return y > base + 4 ? null : {i: [i, v[i], sum(v.slice(0, i))], box: band(X(i) - 2, top, bw + 4, h)}; }};
    },
    tip: (D, [i, n, b]) => [i > 60 ? '접수 기간 61일 이상' : `접수 기간 ${i}일`, `${num(n)}건`, `이보다 짧은 공고 ${num(b)}건`],
    at(D, S, [i]) { S.set(Math.min(60, i)); }
  },

  /* 국가 연구개발 과제: 수행기관에 따라 과제 한 건이 받는 금액 */
  'd-rnd': {
    src: 'd_rnd',
    init(D, S, fig) { onSelect(fig, S, 'm'); },
    draw(D, S, W) {
      const i = +S.m, slim = W < 700, g = slim ? 0 : 190, n = slim ? 30 : 45, cw = Math.floor((W - g) / n), x0 = W - cw * n, rh = slim ? 118 : 108, top = 6, m = [], K = [C.ink, C.ink2, C.teal, C.teal3];
      const X = w => x0 + Math.min(n, Math.max(0, (Math.log10(w) - 3) / 3 * n)) * cw, B = w => Math.min(n - 1, Math.max(0, Math.floor((Math.log10(Math.max(1, w)) - 3) / 3 * n + 1e-9))), rows = D.q[i].map(q => { const c = {}; q.forEach(w => { const b = B(w); c[b] = (c[b] || 0) + 1; }); return c; });
      const py = Math.min(7, (rh - 34) / Math.max(1, ...rows.flatMap(c => Object.values(c)))), H = top + rh * 4 + 26; let s = '';
      [1e3, 3e3, 1e4, 3e4, 1e5, 3e5, 1e6].forEach((w, j) => { const x = Math.round(X(w)) + .5; s += L(x, top, x, top + rh * 4, 'grid') + (slim && j % 2 ? '' : T(x, H - 8, won(w / 1e4), (j === 6 ? E : j ? M : slim ? '' : M) + ' class="k"')); });
      D.perf.forEach((t, r) => {
        const y = top + (r + 1) * rh, md = D.med[i][r]; s += L(0, y, W, y, r === 3 ? 'datum' : '');
        Object.entries(rows[r]).forEach(([b, k]) => { for (let j = 0; j < k; j++) m.push([x0 + b * cw, y - (j + 1) * py, cw - 2, Math.max(1, py - (py > 4 ? 1.5 : 1)), K[r], r]); });
        s += slim ? T(0, y - rh + 18, t, 'class="b halo"') + T(W, y - rh + 18, `과제 ${num(D.n[i][r])}건`, E + ' class="halo"') : T(0, y - 30, t, 'class="b"') + T(0, y - 12, `과제 ${num(D.n[i][r])}건`);
        if (md) { const x = Math.round(X(md * 1e4)) + .5, left = x > W - 130; s += L(x, y - rh + (slim ? 26 : 12), x, y, 'ev') + T(x + (left ? -6 : 6), y - rh + (slim ? 36 : 22), `중앙값 ${won(md)}`, 'class="evt halo" ' + (left ? E : '')); }
      });
      return {H, m, s, btns: [], cell(x, y) { if (x < x0 || y > top + rh * 4) return null; const w = Math.pow(10, 3 + (x - x0) / cw / n * 3); return {i: [w, i], box: `<line x1="${Math.round(x) + .5}" x2="${Math.round(x) + .5}" y1="${top}" y2="${top + rh * 4}" class="datum"/>`}; }};
    },
    tip: (D, [w, i]) => [won(+(w / 1e4).toPrecision(2)) + ' 이하인 과제', ...D.perf.map((t, r) => { const q = D.q[i][r]; return q.length ? `${t} ${Math.round(q.filter(v => v <= w).length / q.length * 100)}%` : `${t} 과제 없음`; })]
  },

  /* 기술 키워드: 41개의 연도별 과제 수를 한 자에 겹쳐 봅니다. */
  'd-keywords': {
    src: 'keywords',
    init(D, S, fig) {
      S.all = D.groups.flatMap(g => g.items.map(k => ({...k, g: g.group}))); S.y = D.years.filter(y => y !== D.partial_year); S.sel = fig.dataset.sel.split(','); S.fig = fig; onSelect(fig, S, 'v');
      const box = $('#kw'), body = $('tbody', box), note = $('.js-max', fig); S.sync = () => { $$('button', body).forEach(b => b.setAttribute('aria-pressed', S.sel.includes(b.dataset.v))); };
      S.flip = v => { const on = S.sel.includes(v); note.hidden = on || S.sel.length < 5; if (on) S.sel = S.sel.filter(x => x !== v); else if (S.sel.length < 5) S.sel.push(v); S.sync(); };
      body.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.flip(b.dataset.v); fig.redraw(); } });
      $('select', box).addEventListener('change', e => { const k = e.target.value; [...body.rows].sort((a, b) => b.dataset[k] - a.dataset[k]).forEach(r => body.append(r)); });
      S.sync();
    },
    draw(D, S, W) {
      const slim = W < 700, l = slim ? 46 : 62, r = slim ? 104 : 176, top = 10, h = slim ? 340 : 460, n = S.y.length, K = [C.ink, C.teal, C.ink2, C.teal3, '#7A8794'], gov = S.v === 'gov_eok', hi = gov ? 4.6 : 4, X = i => l + i / (n - 1) * (W - l - r), Y = v => top + h - Math.log10(v) / hi * h, m = [];
      const path = k => { let d = '', pen = 0; k[S.v].slice(0, n).forEach((v, i) => { if (v < 1) { pen = 0; return; } d += (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); pen = 1; }); return d; };
      let s = '';
      (gov ? [[1e4, '1조 원'], [1e3, '1,000억'], [100, '100억'], [10, '10억'], [1, '1억 원']] : [[1e4, '1만 건'], [1e3, '1,000건'], [100, '100건'], [10, '10건'], [1, '1건']]).forEach(([v, t]) => { const y = Math.round(Y(v)) + .5; s += L(l, y, W - r, y, v === 1 ? 'datum' : 'grid') + T(0, y + 4, t, 'class="k"'); });
      S.y.forEach((y, i) => { if (!slim || i % 3 === 0) s += T(X(i), top + h + 20, y, M + ' class="k"'); });
      S.all.forEach(k => { if (!S.sel.includes(k.kw)) s += `<path d="${path(k)}" class="ln"/>`; });
      const lab = S.sel.map((v, i) => { const k = S.all.find(x => x.kw === v); s += `<path d="${path(k)}" class="ln on" style="stroke:${K[i]}"/>`; k[S.v].slice(0, n).forEach((q, j) => { if (q >= 1) m.push([X(j) - 2.5, Y(q) - 2.5, 5, 5, K[i], 0]); }); return {k, c: K[i], y: Y(Math.max(1, k[S.v][n - 1]))}; }).sort((a, b) => a.y - b.y);
      lab.forEach((a, i) => { a.t = i ? Math.max(a.y, lab[i - 1].t + 34) : Math.max(top + 8, a.y); }); for (let i = lab.length - 1, lim = top + h - 8; i >= 0; i--) { lab[i].t = Math.min(lab[i].t, lim); lim = lab[i].t - 34; }
      lab.forEach(a => { const v = a.k[S.v][n - 1], x = W - r + (slim ? 12 : 22); s += `<path d="M${W - r + 4} ${a.y.toFixed(1)}L${x - 5} ${a.t}" class="ln" style="stroke:${a.c};opacity:1"/>` + T(x, a.t + 1, a.k.kw, `class="b" style="fill:${a.c}${slim ? ';font-size:13px' : ''}"`) + T(x, a.t + 17, gov ? num(v) + '억 원' : num(v) + '건'); });
      return {H: top + h + 28, m, s, btns: [], cell(x, y) { const i = Math.round((x - l) / (W - l - r) * (n - 1)); if (i < 0 || i >= n) return null; let b = 16, f; S.all.forEach(k => { const v = k[S.v][i]; if (v < 1) return; const d = Math.abs(Y(v) - y); if (d < b) { b = d; f = k; } }); return f && {i: [f, i, S.v], box: `<path d="${path(f)}" class="ln on" style="stroke:#0B1D3A"/><rect x="${X(i) - 3}" y="${Y(f[S.v][i]) - 3}" width="6" height="6" fill="#0B1D3A"/>`}; }};
    },
    tip: (D, [k, i]) => [k.kw, `${D.years[i]}년 과제 ${num(k.n[i])}건, 정부연구비 ${num(k.gov_eok[i])}억 원`, k.g],
    at(D, S, [k]) { S.flip(k.kw); }
  },

  /* 투자조합: 결성 연도마다 조합을 규모 순서로 쌓습니다. */
  'd-funds': {
    src: 'd_funds',
    init(D, S, fig) { const lg = () => $$('.lg', fig).forEach(u => { u.hidden = u.dataset.v !== S.v; }); onSelect(fig, S, 'v', lg); lg(); },
    draw(D, S, W) {
      const slim = W < 700, l = slim ? 0 : 52, N = D.y.length, col = (W - l) / N, bw = Math.floor(slim ? col - 5 : S.v === 'size' ? col * (W < 900 ? .42 : .56) : col - 14), top = 14, h = slim ? 300 : 430, base = top + h, m = [], K = [C.ink, C.teal, C.ink3]; let s = '';
      const tot = D.z.map(sum), half = D.z.map((z, i) => { let a = 0, j = 0; while (a < tot[i] / 2) a += z[j++]; return j; });
      if (S.v === 'size') {
        const k = h / Math.max(...tot);
        [5e4, 1e5].forEach(v => { const y = Math.round(base - v * k) + .5; s += L(l, y, W, y, 'grid') + (slim ? T(0, y - 5, v / 1e4 + '조 원', 'class="halo"') : T(0, y + 4, v / 1e4 + '조 원', 'class="k"')); });
        D.z.forEach((z, i) => { const x = Math.round(l + i * col); let y = base; z.forEach((v, j) => { const q = v * k; y -= q; m.push([x, y, bw, q > 2.5 ? q - 1 : q > .5 ? q * .72 : q, j < half[i] ? C.ink : C.ink3, [i, j]]);
            if (j === half[i] - 1 && !slim) { const yy = Math.round(y) + .5; s += L(x + bw, yy, x + bw + 6, yy, 'ev') + T(x + bw + 9, yy + 4, half[i] + '개', 'class="evt"'); } }); });
      } else {
        const g = slim ? 3 : 6, per = Math.floor(bw / g), rows = Math.ceil(Math.max(...D.z.map(z => z.length)) / per), py = Math.min(slim ? 3 : 6, h / rows);
        D.z.forEach((z, i) => { const x = Math.round(l + i * col), o = z.map((_, j) => j).sort((a, b) => D.k[i][a] - D.k[i][b] || a - b); o.forEach((j, q) => m.push([x + (q % per) * g, base - (Math.floor(q / per) + 1) * py, g - (slim ? 1 : 2), py - (slim ? .8 : 1.6), K[D.k[i][j]], [i, j]])); });
      }
      s += L(l, base + .5, W, base + .5, 'datum');
      D.y.forEach((y, i) => { const x = Math.round(l + i * col); if (slim) { s += T(x, base + 18, "'" + String(y).slice(2), 'class="k"') + T(x, base + 35, S.v === 'size' ? (tot[i] / 1e4).toFixed(1) : num(D.z[i].length)); if (S.v === 'size') s += T(x, base + 51, half[i], 'class="evt"'); }
        else s += T(x, base + 20, y, 'class="b"') + T(x, base + 39, (tot[i] / 1e4).toFixed(1) + '조 원', 'class="k"') + T(x, base + 56, num(D.z[i].length) + '개'); });
      if (slim && S.v === 'size') s += T(0, base + 72, '위에서부터 결성 연도, 결성액(조 원), 절반을 차지하는 조합 수');
      return {H: base + (slim ? 78 : 64), m, s, btns: [], near: 4};
    },
    tip: (D, [i, j]) => [num(Math.round(D.z[i][j] * 10) / 10) + '억 원', ['벤처투자회사 등의 조합', '창업기획자의 조합', '개인투자조합'][D.k[i][j]], `${D.y[i]}년 결성 조합 가운데 ${num(j + 1)}번째 규모`]
  },

  /* 국가통계: 업종마다 창업기업이 해마다 얼마나 남는가 */
  'd-policy': {
    src: 'd_policy',
    init(D, S, fig) { onSelect(fig, S, 'y'); },
    draw(D, S, W) {
      const v = D.v[+S.y], slim = W < 700, o = v.map((_, i) => i).sort((a, b) => (b === 0) - (a === 0) || v[b][4] - v[a][4]), g = slim ? 0 : 206, r = slim ? 0 : 176, rh = slim ? 42 : 27, top = 26, pw = W - g - r, X = p => g + p / 100 * pw, H = top + rh * o.length + 2, m = [], ref = Math.round(X(v[0][4])) + .5; let s = '';
      [0, 20, 40, 60, 80, 100].forEach(p => { const x = Math.round(X(p)) + .5; s += (p && p < 100 ? L(x, top, x, H - 2, 'grid') : '') + T(x, 13, p + '%', p === 0 ? '' : p === 100 ? E : M); });
      if (!slim) ['1년', '5년', '7년'].forEach((t, j) => { s += T(W - (2 - j) * 58, 13, t, E + ' class="k"'); });
      s += L(0, top - 4.5, W, top - 4.5, 'datum') + L(ref, top, ref, H - 2, 'ev');
      o.forEach((i, q) => { const y = top + (q + 1) * rh, a = v[i].filter(p => p != null), lo = X(Math.min(...a)), hi = X(Math.max(...a)), cy = y - (slim ? 12 : 13);
        s += L(0, y, W, y, q ? '' : 'datum') + T(0, slim ? y - 24 : y - 8, D.ind[i], `class="${q ? 'k' : 'n'}"`) + (slim ? T(W, y - 24, `5년 ${pct(v[i][4])}`, E) : [0, 4, 6].map((k, j) => T(W - (2 - j) * 58, y - 8, v[i][k] == null ? '' : v[i][k].toFixed(1), E + ` class="${k === 4 ? 'n' : 'k'}"`)).join(''));
        m.push([lo, cy, hi - lo, 1, C.ink3, i]); v[i].forEach((p, k) => { if (p != null) m.push([X(p) - 1, cy - (k === 4 ? 7 : 5), k === 4 ? 3 : 2, k === 4 ? 15 : 11, k === 4 ? C.teal : k === 0 ? C.ink3 : C.ink, i]); }); });
      return {H, m, s, btns: [], cell(x, y) { const q = Math.floor((y - top) / rh); return q < 0 || q >= o.length ? null : {i: [o[q], +S.y], box: band(0, top + q * rh + 1, W, rh - 1)}; }};
    },
    tip: (D, [i, y]) => [D.ind[i], ...D.v[y][i].map((p, k) => p == null ? `${k + 1}년 자료 없음` : `${k + 1}년 ${pct(p)}`)]
  }
};
};
