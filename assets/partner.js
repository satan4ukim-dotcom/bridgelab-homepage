/* 「기술사업화 협력 설계」의 도식(search)과 공동연구 연결망(net). 자료는 build_partner.py, 틀은 v5p.js가 맡습니다. */
'use strict';
window.PLATES_MORE = ({$, $$, C, num, T, L, E, M}) => {
  const ROOT = document.documentElement.dataset.root || '', KEYS = ['lab', 'co', 'dem'], NAME = ['연구기관·대학', '기업', '수요기업'];
  const TX = (x, y, s, o = '') => `<text x="${x}" y="${y}" ${o}>${s}</text>`;
  /* 상대를 좁혀 가는 네 층: [판단할 질문, 대조하는 데이터]와 열마다 남기는 기준 [넓은 화면, 좁은 화면] */
  const ASK = [['같은 분야에서 일하는가', '국가 R&D 과제, 기업의 협업 수요'], ['최근까지 이어 오는가', '과제 연차, 수요를 낸 연도'], ['성과나 수요가 쌓였는가', '특허, 협업 공고'], ['함께할 방법이 확인되는가', '공동연구 기록, 공고의 협업 방식']];
  const FIT = ['우리 조건에 맞는가', '보유기술DB, 기업DB, 브릿지랩이 원문을 읽고 판단합니다'], FROM = ['연구생태계맵', '연구생태계맵', '오픈이노베이션DB'];
  const own = [['보유 기술과 특허에서', '출발합니다'], ['제품에 비어 있는 기술에서', '출발합니다'], ['풀어야 할 문제와 사양에서', '출발합니다']];
  const read = [['비어 있는 기술을 채우는가', '피할 특허와 겹치지 않는가'], ['이전받아 생산할 역량이 있는가', '공고의 신청 자격에 맞는가'], ['요구 사양을 맞출 수 있는가', '실증할 장소와 절차가 있는가']];
  const readS = [['빈 기술을', '채우는가'], ['생산할 역량이', '있는가'], ['요구 사양에', '맞는가']];
  const steps = D => [
    [['과제를 수행한 곳', '과제 수행'], ['3건 이상 수행한 곳', '3건 이상'], ['특허까지 낸 곳', '특허까지 냄'], ['기업과 공동연구한 곳', '기업과 공동연구']],
    [['과제를 수행한 곳', '과제 수행'], ['2개 연도 이상 수행한 곳', '2개 연도 이상'], ['특허까지 낸 곳', '특허까지 냄'], ['대학·연구기관과 공동연구한 곳', '산학연 공동연구']],
    [['협업 수요를 낸 곳', '수요를 냄'], [`${D.oy0}년 이후 수요를 낸 곳`, `${D.oy0}년 이후`], ['공고가 2건 이상인 곳', '공고 2건 이상'], ['실증·공동개발·구매를 제시한 곳', '실증·구매 제시']]];
  const LINK = [[['기술을 사업화할 기업', '사업화할', '기업'], ['비어 있는 기술을 채울 연구그룹', '빈 기술을 채울', '연구그룹']], [['실증하고 구매할 수요처', '실증·구매할', '수요처'], ['문제를 풀 기술과 제품', '문제를 풀', '기술과 제품']]];
  const SIZE = [[8, 24], [6, 18], [5, 14], [4, 11], [3, 8], [2, 5], [2, 4]];   /* 획 하나가 차지하는 칸. 열마다 수가 크게 달라 크기를 따로 고릅니다. */
  const arrow = (x1, x2, y) => { const d = x2 > x1 ? -1 : 1; return `<path class="ar" d="M${x1} ${y}H${x2}M${x2 + d * 6} ${y - 4}L${x2} ${y}L${x2 + d * 6} ${y + 4}"/>`; };

  const search = {
    src: 'p_search',
    init(D, S, fig) { const s = $('select', fig); S.i = +s.value; s.addEventListener('change', () => { S.i = +s.value; fig.redraw(); this.say(D, S, fig); }); this.say(D, S, fig); },
    say(D, S, fig) { const r = D.rows[S.i]; $('.pl__n', fig).textContent = `${r.t} 분야에서 ` + KEYS.map((k, i) => `${NAME[i]} ${num(r[k][0])}곳은 ${num(r[k][3])}곳`).join(', ') + '으로 좁혀집니다.'; },
    draw(D, S, W) {
      const wide = W >= 1000, slim = W < 700, g = wide ? 212 : 0, gap = slim ? 8 : 28, cw = Math.floor((W - g - gap * 2) / 3), X = i => g + i * (cw + gap), mid = i => Math.round(X(i) + cw / 2), row = D.rows[S.i], ST = steps(D), m = [], zone = [], K = [C.ink3, C.ink2, C.ink, C.teal];
      let s = '', y = 0;
      const ask = (q, d, yy) => wide ? TX(0, yy + 15, q, 'class="b"') + TX(0, yy + 36, d.split(', ').slice(0, 2).join(', ')) + (d.split(', ').length > 2 ? TX(0, yy + 53, d.split(', ').slice(2).join(', ')) : '') : TX(0, yy + 15, q, 'class="b"') + (slim ? '' : TX(W, yy + 15, d, E));
      /* 1. 세 주체 */
      const bw = [671, 519, 804], wh = 318, bh = Math.min(104, Math.floor(cw / bw[2] * wh));   /* 가장 넓은 그림이 열 너비를 넘지 않게 합니다. */
      if (wide) s += ask('서로가 서로를 찾습니다', '화살표는 찾는 쪽에서, 찾는 상대로 향합니다', 118);
      KEYS.forEach((k, i) => { const h = bh, w = bw[i] / wh * h; s += `<image href="${ROOT}assets/img/actor_${k}.png" x="${mid(i) - w / 2}" y="${bh - h}" width="${w}" height="${h}"/>` + TX(mid(i), bh + 22, NAME[i], M + ' class="b"');
        s += slim ? '' : TX(mid(i), bh + 41, own[i].join(' '), M); });
      y = bh + (slim ? 38 : 68);
      /* 2. 서로를 찾는 방향 */
      LINK.forEach((l, i) => { const a = mid(i) + (slim ? 4 : 10), b = mid(i + 1) - (slim ? 4 : 10), c = (a + b) / 2;
        l.forEach((t, j) => { const yy = y + j * (slim ? 50 : 38); s += (slim ? TX(c, yy + 10, t[1], M + ' class="k"') + TX(c, yy + 24, t[2], M + ' class="k"') : TX(c, yy + 13, t[0], M + ' class="k"')) + (j ? arrow(b, a, yy + (slim ? 31 : 21)) : arrow(a, b, yy + (slim ? 31 : 21))); }); });
      if (!slim) KEYS.forEach((k, i) => { s += L(mid(i) + .5, y + 8, mid(i) + .5, y + 66, 'datum'); }); else KEYS.forEach((k, i) => { s += L(mid(i) + .5, y + 16, mid(i) + .5, y + 88, 'datum'); });
      y += slim ? 108 : 88;
      s += L(0, y + .5, W, y + .5, 'datum') + (wide ? TX(0, y + 23, '대조하는 데이터', 'class="b"') : '') + FROM.map((t, i) => TX(mid(i), y + 23, t, M + ' class="db"')).join(''); y += 36;
      /* 3. 네 층으로 좁히기. 획 하나가 기관 한 곳이고, 층이 내려갈수록 남은 곳만 그립니다. */
      const mark = KEYS.map(k => SIZE.find(([a, b]) => Math.ceil(row[k][0] / Math.floor(cw / a)) * b <= (slim ? 96 : 84)) || [2, 4]);
      const box = KEYS.map((k, i) => { const [px, py] = mark[i], n0 = row[k][0], c0 = Math.min(Math.floor(cw / px), n0); return row[k].map(v => { const c = Math.max(1, Math.min(v, Math.round(c0 * Math.sqrt(v / n0)))); return {c, r: Math.ceil(v / c), w: c * px, h: Math.ceil(v / c) * py}; }); });
      const tops = [], head = wide ? 26 : slim ? 58 : 54; let yy = y;
      ASK.forEach((q, j) => { const h = Math.max(...KEYS.map((k, i) => box[i][j].h), wide ? 44 : 0); s += L(0, yy + .5, W, yy + .5) + ask(...q, yy + 12); tops.push([yy, yy + 12 + head, h]); yy += 12 + head + h + 16; });
      let tint = '';
      KEYS.forEach((k, i) => box[i].forEach((b, j) => { const top = tops[j][1], [px, py] = mark[i], x0 = Math.round(mid(i) - b.w / 2), v = row[k][j], fat = px > 2 ? px - 1 : 1.2;
        for (let q = 0; q < v; q++) { const r = Math.floor(q / b.c), last = r === b.r - 1, n = last ? v - r * b.c : b.c; m.push([x0 + (q % b.c) * px + (last ? Math.floor((b.c - n) / 2) * px : 0), top + r * py, fat, py - (py > 5 ? 2 : 1), K[j]]); }
        if (j < 3) { const n = box[i][j + 1], x1 = Math.round(mid(i) - n.w / 2), t1 = tops[j + 1][1]; tint += `<path class="fn" d="M${x0} ${top + b.h + 2}H${x0 + b.w}L${x1 + n.w} ${t1 - 3}H${x1}Z"/>`; }
        const t = ST[i][j], c = j === 3 ? ' class="n tl"' : ' class="n"';
        s += slim ? TX(mid(i), top - 21, num(v) + '곳', M + c) + TX(mid(i), top - 7, t[1], M) : TX(mid(i), top - 8, `<tspan class="h">${t[0]}</tspan> ${num(v)}`, M + c);
        zone.push({x: X(i), y: tops[j][0], w: cw, h: tops[j][2] + head + 28, i: [i, j]}); }));
      /* 4. 원문을 읽고 판단하기 */
      y = yy; s += L(0, y + .5, W, y + .5) + ask(FIT[0], wide ? FIT[1] : '브릿지랩이 원문을 읽고 판단합니다', y + 12);
      const ry = y + (wide ? 27 : 54); KEYS.forEach((k, i) => (slim ? readS : read)[i].forEach((t, j) => { s += TX(mid(i), ry + j * 20, t, M + (slim ? '' : ' class="k"')); }));
      /* 5. 하나의 계획으로 모으기 */
      const jy = ry + 34, ky = jy + 34, zx = mid(1); s += `<path class="jn" d="M${mid(0)} ${jy}V${jy + 14}H${mid(2)}V${jy}M${zx} ${jy}V${ky}M${zx - 4} ${ky - 6}L${zx} ${ky}L${zx + 4} ${ky - 6}"/>`;
      return {H: ky + 4, m, s: tint + s, btns: [], cell(x, yp) { const z = zone.find(q => x >= q.x && x < q.x + q.w && yp >= q.y && yp < q.y + q.h); return z && {i: [S.i, ...z.i], box: `<rect x="${z.x}" y="${z.y + 1}" width="${z.w}" height="${z.h - 1}" fill="#00A6A6" opacity=".07"/>`}; }};
    },
    tip(D, [r, i, j]) { const v = D.rows[r][KEYS[i]], t = steps(D)[i][j][0]; return [`${D.rows[r].t} · ${NAME[i]} ${num(v[j])}곳`, t, ...(j ? [`앞 단계 ${num(v[j - 1])}곳 가운데 ${Math.round(v[j] / v[j - 1] * 100)}%`] : []), i < 2 ? `${D.y0}~${D.y1}년 국가 R&D 과제` : `${D.oi_as_of}까지 모은 공고`]; }
  };

  const net = {
    src: 'p_net', N: ['대학', '출연·국공립 연구소', '기업', '그 밖의 기관'],
    init(D, S) { S.to = D.n.map(() => []); D.e.forEach(([a, b], k) => { S.to[a].push(k); S.to[b].push(k); }); },
    draw(D, S, W) {
      const slim = W < 700, H = Math.round(slim ? W * 1.75 : W * .43), z = slim ? .62 : W / 1144, R = D.n.map(n => (2.2 + n[3] ** .5 * .98) * z), pad = 12 * z + 4, f = v => v.toFixed(1),
        P = D.n.map(([x, y]) => slim ? [pad + y * (W - pad * 2), pad + x * (H - pad * 2)] : [pad + x * (W - pad * 2), pad + y * (H - pad * 2)]), seg = k => { const [a, b] = D.e[k]; return `M${f(P[a][0])} ${f(P[a][1])}L${f(P[b][0])} ${f(P[b][1])}`; };
      const lv = [[], [], []]; D.e.forEach((e, k) => lv[e[2] < 12 ? 0 : e[2] < 30 ? 1 : 2].push(seg(k)));
      let s = lv.map((p, i) => `<path class="ed e${i}" d="${p.join('')}"/>`).join('') + '<g class="hn"></g>';
      s += [0, 1, 2, 3].map(t => `<g fill="${[C.ink, C.ink2, C.teal, C.ink3][t]}">` + D.n.map((n, i) => n[2] === t ? `<circle cx="${f(P[i][0])}" cy="${f(P[i][1])}" r="${f(R[i])}"/>` : '').join('') + '</g>').join('');
      return {H, m: [], s, btns: [], cell(x, y) { let b = -1, d = 14; P.forEach((p, i) => { const q = Math.hypot(p[0] - x, p[1] - y) - R[i]; if (q < d) { d = q; b = i; } }); const hn = document.querySelector('.pl[data-plate=net] .hn'); if (hn) hn.innerHTML = b < 0 ? '' : `<path class="eh" d="${S.to[b].map(seg).join('')}"/>`;
        return b < 0 ? null : {i: b, box: `<circle cx="${P[b][0]}" cy="${P[b][1]}" r="${R[b] + 5}" fill="none" stroke="#00A6A6" stroke-width="2"/>`}; }};
    },
    tip(D, i) { const n = D.n[i], c = [0, 0, 0, 0]; D.e.forEach(([a, b]) => { if (a === i) c[D.n[b][2]]++; else if (b === i) c[D.n[a][2]]++; }); return [`${this.N[n[2]]} 1곳`, `그림 안에서 ${num(n[3])}곳과 공동연구`, c.map((v, k) => v ? `${this.N[k]} ${v}` : '').filter(Boolean).join(', ')]; }
  };
  return {search, net};
};
