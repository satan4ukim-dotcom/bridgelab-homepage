/* 「기술사업화 협력 설계」의 도식(search), 매칭 이후의 연계 절차(link), 공동연구 연결망(net). 자료는 build_partner.py, 틀은 v5p.js가 맡습니다. */
'use strict';
window.PLATES_MORE = ({$, $$, C, num, T, L, E, M}) => {
  const ROOT = document.documentElement.dataset.root || '', KEYS = ['lab', 'co', 'dem'], NAME = ['연구기관·대학', '기업', '수요기업'];
  const TX = (x, y, s, o = '') => `<text x="${x}" y="${y}" ${o}>${s}</text>`;
  /* 상대를 좁혀 가는 네 층: [판단할 질문, 대조하는 데이터]와 열마다 남기는 기준 [넓은 화면, 좁은 화면] */
  const ASK = [['분야 일치 여부', '국가 R&D 과제, 기업의 협업 수요'], ['활동 지속 여부', '과제 연차, 수요 제시 연도'], ['성과·수요 축적 여부', '특허, 협업 공고'], ['협력 방식 확인 여부', '공동연구 기록, 공고의 협업 방식']];
  const FIT = ['협력 조건 부합 여부', '보유기술DB, 기업DB, 브릿지랩이 원문을 검토하여 판단'], FROM = ['연구생태계맵', '연구생태계맵', '오픈이노베이션DB'];
  const own = ['보유 기술과 특허 기준', '제품에 필요한 미보유 기술 기준', '해결할 문제와 요구 사양 기준'];
  const read = [['미보유 기술 보완 여부', '선행 특허와의 중복 여부'], ['기술이전 후 생산 역량 보유 여부', '공고 신청 자격 충족 여부'], ['요구 사양 충족 가능 여부', '실증 장소와 절차 확보 여부']];
  const readS = [['미보유 기술', '보완 여부'], ['생산 역량', '보유 여부'], ['요구 사양', '충족 여부']];
  const steps = D => [
    [['과제 수행 기관', '과제 수행'], ['3건 이상 수행 기관', '3건 이상'], ['특허 성과 확인 기관', '특허 성과 확인'], ['기업과 공동연구한 기관', '기업과 공동연구']],
    [['과제 수행 기업', '과제 수행'], ['2개 연도 이상 수행 기업', '2개 연도 이상'], ['특허 성과 확인 기업', '특허 성과 확인'], ['대학·연구기관과 공동연구한 기업', '산학연 공동연구']],
    [['협업 수요 제시 기업', '협업 수요 제시'], [`${D.oy0}년 이후 수요 제시 기업`, `${D.oy0}년 이후`], ['공고 2건 이상 기업', '공고 2건 이상'], ['실증·공동개발·구매 제시 기업', '실증·구매 등 제시']]];
  const LINK = [[['기술을 사업화할 기업', '사업화할', '기업'], ['미보유 기술을 보완할 연구그룹', '기술을 보완할', '연구그룹']], [['실증·구매 수요처', '실증·구매', '수요처'], ['문제 해결에 필요한 기술과 제품', '문제를 해결할', '기술과 제품']]];
  const SIZE = [[8, 24], [6, 18], [5, 14], [4, 11], [3, 8], [2, 5], [2, 4]];   /* 획 하나가 차지하는 칸. 열마다 수가 크게 달라 크기를 따로 고릅니다. */
  const arrow = (x1, x2, y) => { const d = x2 > x1 ? -1 : 1; return `<path class="ar" d="M${x1} ${y}H${x2}M${x2 + d * 6} ${y - 4}L${x2} ${y}L${x2 + d * 6} ${y + 4}"/>`; };

  const search = {
    src: 'p_search',
    init(D, S, fig) { const s = $('select', fig); S.i = +s.value; s.addEventListener('change', () => { S.i = +s.value; fig.redraw(); this.say(D, S, fig); }); this.say(D, S, fig); },
    say(D, S, fig) { const r = D.rows[S.i]; $('.pl__n', fig).textContent = `${r.t} 분야는 ` + KEYS.map((k, i) => `${NAME[i]} ${num(r[k][0])}곳 중 ${num(r[k][3])}곳`).join(', ') + '이 네 가지 기준을 충족합니다.'; },
    draw(D, S, W) {
      const wide = W >= 1000, slim = W < 700, g = wide ? 212 : 0, gap = slim ? 8 : 28, cw = Math.floor((W - g - gap * 2) / 3), X = i => g + i * (cw + gap), mid = i => Math.round(X(i) + cw / 2), row = D.rows[S.i], ST = steps(D), m = [], zone = [], K = [C.ink3, C.ink2, C.ink, C.teal];
      let s = '', y = 0;
      const ask = (q, d, yy) => wide ? TX(0, yy + 15, q, 'class="b"') + TX(0, yy + 36, d.split(', ').slice(0, 2).join(', ')) + (d.split(', ').length > 2 ? TX(0, yy + 53, d.split(', ').slice(2).join(', ')) : '') : TX(0, yy + 15, q, 'class="b"') + (slim ? '' : TX(W, yy + 15, d, E));
      /* 1. 세 주체 */
      const bw = [671, 519, 804], wh = 318, bh = Math.min(104, Math.floor(cw / bw[2] * wh));   /* 가장 넓은 그림이 열 너비를 넘지 않게 합니다. */
      if (wide) s += ask('상호 발굴 방향', '화살표: 발굴 주체에서 발굴 대상으로', 118);
      KEYS.forEach((k, i) => { const h = bh, w = bw[i] / wh * h; s += `<image href="${ROOT}assets/img/actor_${k}.png" x="${mid(i) - w / 2}" y="${bh - h}" width="${w}" height="${h}"/>` + TX(mid(i), bh + 22, NAME[i], M + ' class="b"');
        s += slim ? '' : TX(mid(i), bh + 41, own[i], M); });
      y = bh + (slim ? 38 : 68);
      /* 2. 서로를 찾는 방향 */
      LINK.forEach((l, i) => { const a = mid(i) + (slim ? 4 : 10), b = mid(i + 1) - (slim ? 4 : 10), c = (a + b) / 2;
        l.forEach((t, j) => { const yy = y + j * (slim ? 50 : 38); s += (slim ? TX(c, yy + 10, t[1], M + ' class="k"') + TX(c, yy + 24, t[2], M + ' class="k"') : TX(c, yy + 13, t[0], M + ' class="k"')) + (j ? arrow(b, a, yy + (slim ? 31 : 21)) : arrow(a, b, yy + (slim ? 31 : 21))); }); });
      if (!slim) KEYS.forEach((k, i) => { s += L(mid(i) + .5, y + 8, mid(i) + .5, y + 66, 'datum'); }); else KEYS.forEach((k, i) => { s += L(mid(i) + .5, y + 16, mid(i) + .5, y + 88, 'datum'); });
      y += slim ? 108 : 88;
      s += L(0, y + .5, W, y + .5, 'datum') + (wide ? TX(0, y + 23, '대조 데이터', 'class="b"') : '') + FROM.map((t, i) => TX(mid(i), y + 23, t, M + ' class="db"')).join(''); y += 36;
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
      y = yy; s += L(0, y + .5, W, y + .5) + ask(FIT[0], wide ? FIT[1] : '브릿지랩이 원문을 검토하여 판단', y + 12);
      const ry = y + (wide ? 27 : 54); KEYS.forEach((k, i) => (slim ? readS : read)[i].forEach((t, j) => { s += TX(mid(i), ry + j * 20, t, M + (slim ? '' : ' class="k"')); }));
      /* 5. 하나의 계획으로 모으기 */
      const jy = ry + 34, ky = jy + 34, zx = mid(1); s += `<path class="jn" d="M${mid(0)} ${jy}V${jy + 14}H${mid(2)}V${jy}M${zx} ${jy}V${ky}M${zx - 4} ${ky - 6}L${zx} ${ky}L${zx + 4} ${ky - 6}"/>`;
      return {H: ky + 4, m, s: tint + s, btns: [], cell(x, yp) { const z = zone.find(q => x >= q.x && x < q.x + q.w && yp >= q.y && yp < q.y + q.h); return z && {i: [S.i, ...z.i], box: `<rect x="${z.x}" y="${z.y + 1}" width="${z.w}" height="${z.h - 1}" fill="#00A6A6" opacity=".07"/>`}; }};
    },
    tip(D, [r, i, j]) { const v = D.rows[r][KEYS[i]], t = steps(D)[i][j][0]; return [`${D.rows[r].t} · ${NAME[i]} ${num(v[j])}곳`, t, ...(j ? [`전 단계 ${num(v[j - 1])}곳 중 ${Math.round(v[j] / v[j - 1] * 100)}%`] : []), i < 2 ? `${D.y0}~${D.y1}년 국가 R&D 과제` : `${D.oi_as_of}까지 수집한 공고`]; }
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
    tip(D, i) { const n = D.n[i], c = [0, 0, 0, 0]; D.e.forEach(([a, b]) => { if (a === i) c[D.n[b][2]]++; else if (b === i) c[D.n[a][2]]++; }); return [`${this.N[n[2]]} 1곳`, `표시 기관 중 ${num(n[3])}곳과 공동연구`, c.map((v, k) => v ? `${this.N[k]} ${v}` : '').filter(Boolean).join(', ')]; }
  };
  /* 매칭 이후: 기술이전 → 두 갈래의 후속연구. 획 하나가 한 달이고 높이가 정부지원 한도입니다. */
  const link = {
    src: 'p_link', init() {},
    STEP: [['권리 현황 확인', '특허 등록 상태, 권리자'], ['선행 특허 대조', '제품과의 중복 여부'], ['이전 조건 협의', '실시권 형태, 기술료'], ['거래예정 확인', '기술이전 거래예정확인서']],
    NEED: ['기술이전 거래예정확인서', '1단계 완료, 기술이전 계약', '수요처 구매동의서·구매계약서'], WORK: ['적용 타당성 검증', '사업화 기술개발', '수요처 제안 제품 개발'],
    PLAN: [['기술수요조사 제안', '신규 과제로 추진할 기술 제안'], ['연구기획과제 수행', '타당성 분석 및 추진체계 수립'], ['신규 사업 공모 신청', '산학연 공동연구기관 구성']],
    draw(D, S, W) {
      const wide = W >= 1000, slim = W < 700, g = wide ? 212 : 0, B = W - g, m = [], zone = [], hy = 9, V = D.stages, SC = [C.ink3, C.ink2, C.teal];
      let s = '', y = 0;
      const lab = (yy, a, b = []) => TX(0, yy + 15, a, 'class="b"') + (wide ? b.map((t, i) => TX(0, yy + 36 + i * 17, t)).join('') : slim ? '' : TX(W, yy + 15, b.join(' '), E));
      const won = v => v >= 1 ? `${v}억원` : `${v * 10}천만원`, term = v => v === 24 ? '최대 2년' : `${v}개월`, cap = (v, i) => `${term(v[1])}, ${won(v[2])}${i ? ' 이내' : ''}`;
      const down = (x, a, b) => `<path class="jn" d="M${x} ${a}V${b}M${x - 4} ${b - 6}L${x} ${b}L${x + 4} ${b - 6}"/>`;
      /* 1. 매칭된 기관과 기업 */
      const bh = slim ? 46 : 78, w1 = 671 / 318 * bh, w2 = 519 / 318 * bh, x1 = g + (slim ? 0 : B * .08), x2 = W - w2 - (slim ? 0 : B * .08), a = x1 + w1 + (slim ? 8 : 24), b = x2 - (slim ? 8 : 24), c = (a + b) / 2, my = Math.round(bh / 2);
      s += (wide ? lab(20, '매칭 기관 및 기업', ['발굴 절차를 거쳐 선정']) : '') + `<image href="${ROOT}assets/img/actor_lab.png" x="${x1}" y="0" width="${w1}" height="${bh}"/><image href="${ROOT}assets/img/actor_co.png" x="${x2}" y="0" width="${w2}" height="${bh}"/>`
        + TX(x1 + w1 / 2, bh + 21, '연구기관·대학', M + ' class="b"') + TX(x2 + w2 / 2, bh + 21, '기업', M + ' class="b"')
        + TX(c, my - 16, slim ? '특허·기술' : '특허·기술 실시권', M + ' class="k"') + arrow(a, b, my - 8.5) + arrow(b, a, my + 9.5) + TX(c, my + 27, slim ? '기술료·사양' : '기술료, 제품 요구 사양', M + ' class="k"');
      y = bh + 44;
      /* 2. 기술이전 네 단계 */
      s += L(0, y + .5, W, y + .5, 'datum') + lab(y + 12, '기술이전', ['브릿지랩이 단계별로 지원']);
      const sy = y + (wide ? 12 : 42), cw = B / 4;
      this.STEP.forEach((t, i) => { if (slim) s += TX(0, sy + 15 + i * 26, `${i + 1}`, 'class="n tl"') + TX(18, sy + 15 + i * 26, t[0], 'class="k"') + TX(W, sy + 15 + i * 26, t[1], E);
        else s += TX(g + i * cw, sy + 15, `<tspan class="tl">${i + 1}</tspan>  ${t[0]}`, 'class="b"') + TX(g + i * cw, sy + 36, t[1]) + (i < 3 ? `<path class="ar" d="M${g + (i + 1) * cw - 26} ${sy + 6}l4 4l-4 4"/>` : ''); });
      y = sy + (slim ? 118 : 58);
      /* 3. 경로 1: 민관공동기술사업화 */
      const tot = V.reduce((q, v) => q + v[1], 0), px = slim ? 11 : Math.min(13, Math.floor((B - 130) / tot)), gp = slim ? 0 : (B - tot * px) / 2, xs = slim ? [0, 0, 0] : [g, g + V[0][1] * px + gp, g + (V[0][1] + V[1][1]) * px + gp * 2];
      const bars = (x, base, k, h, col) => { for (let q = 0; q < k; q++) m.push([x + q * px, base - h, px - (px > 11 ? 3 : 2), h, col]); };
      s += L(0, y + .5, W, y + .5, 'datum') + lab(y + 12, '경로 1. 민관공동기술사업화', ['공공기술을 이전받은', '중소기업이 주관']);
      if (slim) { let yy = y + 40; V.forEach((v, i) => { const h = v[2] * 6; s += TX(0, yy + 14, v[0], 'class="k"') + TX(W, yy + 14, cap(v, i), E + ' class="n"'); bars(0, yy + 26 + h, v[1], h, SC[i]); s += TX(0, yy + 26 + h + 19, `신청 요건: ${this.NEED[i]}`); zone.push({x: 0, y: yy, w: W, h: h + 54, i: [0, i]}); yy += h + 64; }); y = yy; }
      else { const base = y + (wide ? 150 : 178); V.forEach((v, i) => { const h = v[2] * hy, x = xs[i], w = v[1] * px; bars(x, base, v[1], h, SC[i]); s += TX(x, base - h - 27, v[0], 'class="k" style="font-weight:600"') + TX(x, base - h - 9, cap(v, i), 'class="n"') + TX(x, base + 21, this.WORK[i], 'class="k"') + TX(x, base + 40, this.NEED[i]);
          if (i < 2) s += arrow(x + w + 10, xs[i + 1] - 12, base - 4.5); zone.push({x, y: base - h - 42, w: Math.max(w, 150), h: h + 88, i: [0, i]}); });
        s += L(g, base + .5, W, base + .5) + (wide ? TX(0, base + 21, '수행 내용') + TX(0, base + 40, '신청 요건') : ''); y = base + 60; }
      /* 4. 경로 2: 대형과제 기획. 월별 공고 수, 기획연구의 기간과 한도, 규모가 정해지지 않은 본과제 */
      s += L(0, y + .5, W, y + .5, 'datum') + lab(y + 12, '경로 2. 대형과제 기획', ['연구기관과 기업이', '신규 과제를 공동 제안']);
      const sv = D.sv, n = sv.reduce((q, v) => q + v, 0), p = D.plan, mx = Math.max(...sv), u = 5, P = this.PLAN, fy = slim ? 6 : hy;
      const hist = (x, base) => { sv.forEach((v, i) => { for (let q = 0; q < v; q++) m.push([x + i * 10, base - (q + 1) * u, 8, u - 1.5, C.ink3]); }); return L(x, base + .5, x + 118, base + .5) + TX(x, base + 15, '1월') + TX(x + 118, base + 15, '12월', E); };
      const t2 = `${p[0]}~${p[1]}개월, ${won(p[2])}~${won(p[3])} 내외`, t1 = `${D.sv_y}년 공고 ${num(n)}건`;
      if (slim) { let yy = y + 40, h = mx * u; s += TX(0, yy + 14, P[0][0], 'class="k"') + TX(W, yy + 14, t1, E + ' class="n"') + hist(0, yy + 26 + h) + TX(W, yy + 26 + h, '획 1개: 공고 1건', E); zone.push({x: 0, y: yy, w: W, h: h + 48, i: [1, 0]}); yy += h + 62;
        s += TX(0, yy + 14, P[1][0], 'class="k"') + TX(W, yy + 14, t2, E + ' class="n"'); bars(0, yy + 26 + p[3] * fy, p[1], p[3] * fy, C.ink2); s += TX(0, yy + 45 + p[3] * fy, P[1][1]); zone.push({x: 0, y: yy, w: W, h: p[3] * fy + 54, i: [1, 1]}); yy += p[3] * fy + 66;
        s += TX(0, yy + 14, P[2][0], 'class="k"') + TX(W, yy + 14, '규모는 공고별 상이', E) + `<rect class="ds" x=".5" y="${yy + 26.5}" width="${W - 1}" height="34"/>` + TX(0, yy + 80, P[2][1]); zone.push({x: 0, y: yy, w: W, h: 88, i: [1, 2]}); y = yy + 92; }
      else { const base = y + (wide ? 54 : 76) + Math.max(mx * u, 60); s += hist(xs[0], base) + TX(xs[0], base - mx * u - 27, P[0][0], 'class="k" style="font-weight:600"') + TX(xs[0], base - mx * u - 9, t1, 'class="n"');
        bars(xs[1], base, p[1], p[3] * fy, C.ink2); s += TX(xs[1], base - p[3] * fy - 27, P[1][0], 'class="k" style="font-weight:600"') + TX(xs[1], base - p[3] * fy - 9, t2, 'class="n"') + L(xs[1], base + .5, W, base + .5);
        s += `<rect class="ds" x="${xs[2] + .5}" y="${base - 53.5}" width="${W - xs[2] - 1}" height="54"/>` + TX(xs[2], base - 63, P[2][0], 'class="k" style="font-weight:600"') + TX((xs[2] + W) / 2, base - 22, '기간과 규모는 공고별 상이', M);
        s += arrow(xs[0] + 128, xs[1] - 12, base - 4.5) + arrow(xs[1] + p[1] * px + 10, xs[2] - 12, base - 4.5) + P.map((t, i) => TX(xs[i], base + 36, i ? t[1] : t[1].replace('신규 과제로 추진할', '신규 과제용'), 'class="k"')).join('') + (wide ? TX(0, base + 36, '수행 내용') : '');
        [[xs[0], 150], [xs[1], 200], [xs[2], W - xs[2]]].forEach(([x, w], i) => zone.push({x, y: base - 96, w, h: 142, i: [1, i]})); y = base + 48; }
      const zx = Math.round(g + B / 2); s += down(zx, y + 6, y + 34);
      return {H: y + 38, m, s, btns: [], cell(x, yp) { const z = zone.find(q => x >= q.x && x < q.x + q.w && yp >= q.y && yp < q.y + q.h); return z && {i: z.i, box: `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" fill="#00A6A6" opacity=".07"/>`}; }};
    },
    tip(D, [r, i]) {
      if (!r) return [`${D.stages[i][0]} · ${D.year}년 공고 기준`, this.WORK[i], `신청 요건: ${this.NEED[i]}`, `정부지원 비중: 연구개발비의 ${D.share}% 이내`];
      const n = D.sv.reduce((q, v) => q + v, 0), mx = Math.max(...D.sv);
      return [[`기술수요조사 공고 ${num(n)}건`, `${D.sv_y}년 국가연구개발사업`, `가장 많은 달: ${D.sv.map((v, k) => v === mx ? `${k + 1}월` : '').filter(Boolean).join(', ')} ${mx}건`], ['연구기획과제', '산업기술R&D연구기획사업 기준', `${D.plan[0]}~${D.plan[1]}개월, ${D.plan[2]}억~${D.plan[3]}억원 내외`], ['신규 사업 공모', '연구기관과 기업의 공동 신청', '기간과 규모는 공고별 상이']][i];
    }
  };
  return {search, link, net};
};
