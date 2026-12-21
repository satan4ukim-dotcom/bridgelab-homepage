/* 「기술사업화 협력 설계」의 도식(search), 매칭 후 연계 예시(link), 공동연구 연결망(net). 자료는 build_partner.py, 틀은 v5p.js가 맡습니다. */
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
  /* 매칭 후: 두 가지 예시를 계단으로 그립니다. 칸의 비율은 납품 장표와 같습니다. *숫자*는 크게 적습니다. */
  const link = {
    src: 'p_link', init() {},
    sets(D) {
      const V = D.stages, B = D.big, n = D.sv.reduce((q, v) => q + v, 0);
      return [{h: '예시 1. 민관공동기술사업화(안정형)', p: '공공연구기관의 기술을 이전받은 중소기업 전용 사업이며, 1단계와 2단계가 제도로 연결됩니다.', x: [[45, 153], [210, 204], [425, 272], [709, 207]], on: 2, r: [
        ['', '0단계 · 준비', '신청 전', '거래예정확인서, 공동연구 MOU', '신청 자격을 갖추는 준비 단계'],
        [`*${V[0][2]}*억원 · ${V[0][1]}개월`, '1단계 · 본선 진입', '1차 연도', '민관공동기술사업화R&amp;D 기술이전사업화 1단계', 'PoC·PoM, 적용 타당성 검증과 지식재산 전략 수립'],
        [`최대 *${V[1][2]}*억원 · ${V[1][1]}개월`, '2단계 · 핵심', '2~3차 연도', '기술이전사업화 2단계 사업화R&amp;D', '시제품 개발과 현장 실증, 혁신제품 지정 근거 확보'],
        [`최대 *${V[2][2]}*억원 · ${V[2][1]}개월`, '3단계 · 회수', '4~5차 연도', '민관공동기술사업화R&amp;D 구매연계(조달혁신)', '공공수요처의 구매 이행으로 매출 전환']]},
      {h: '예시 2. 대형과제 기획(도전형)', p: '기술수요조사에 신규 과제를 제안하고, 공모와 단계평가를 거쳐 본연구로 확대합니다.', x: [[45, 210], [266, 232], [510, 210], [731, 184]], dash: 2, r: [
        ['비용 *0*원', '1단계 · 무자본 선점', '공모 전', '기술수요조사 제안', `신규 과제로 추진할 기술 제안(${D.sv_y}년 공고 ${num(n)}건)`],
        [`*${B[0][2]}*억원 → *${B[1][2]}*억원 내외`, '2단계 · 확대', '1~2차 연도', '개념연구, 선행연구', `경쟁형 과제로 단계평가마다 ${B[0][3]}개에서 ${B[1][3]}개, ${B[2][3]}개로 선별`],
        [`연 *${B[2][2]}*억원 내외 · ${B[2][1]}년`, '3단계 · 본연구', '3~6차 연도', '대형과제 본연구', '단계평가를 통과한 과제만 지원'],
        [`연 *${B[3][2]}*억원 내외 · ${B[3][1]}년`, '4단계 · 확산', '7~8차 연도', '실증과 사업화', '사업성 평가를 거쳐 지원']]}];
    },
    draw(D, S, W) {
      const slim = W < 700, m = [], zone = [], bh = slim ? 32 : 38, up = 46, big = t => t.replace(/\*(.+?)\*/g, '<tspan class="bg">$1</tspan>');
      const wide = (t, z = 1) => z * [...t.replace('&amp;', '&')].reduce((q, c) => q + (/[가-힣]/.test(c) ? 10.6 : c === ' ' ? 3.2 : 7), 0);
      /* 마지막 줄에 한 단어만 남으면 앞줄의 끝 단어를 내립니다. */
      const wrap = (t, w, u = 1) => { const R = t.split(' ').reduce((L, k) => { const z = L[L.length - 1]; if (z && wide(`${z} ${k}`, u) <= w) L[L.length - 1] = `${z} ${k}`; else L.push(k); return L; }, []); const n = R.length, p = n > 1 ? R[n - 2].split(' ') : []; if (p.length > 2 && !R[n - 1].includes(' ')) { R[n - 1] = `${p.pop()} ${R[n - 1]}`; R[n - 2] = p.join(' '); } return R; };
      let s = '', y = 0;
      this.sets(D).forEach((A, a) => {
        s += L(0, y + .5, W, y + .5, 'datum') + TX(0, y + 28, A.h, 'class="b"'); wrap(A.p, W).forEach((t, i) => { s += TX(0, y + 50 + i * 18, t); });
        const y0 = y + (slim ? 50 + wrap(A.p, W).length * 18 : 92), k = W / 870; let yy = y0, end = 0;
        A.r.forEach((r, i) => {
          const x = slim ? i * 14 : (A.x[i][0] - 45) * k, w = slim ? W - 42 : A.x[i][1] * k, top = slim ? yy + (r[0] ? 34 : 8) : y0 + (3 - i) * up;
          const on = i === A.on, ds = i === A.dash; if (on) m.push([x, top, w, bh, C.ink]);
          s += (r[0] ? TX(x, top - 11, big(r[0]), 'class="am"') : '') + (on ? '' : `<rect class="${ds ? 'ds' : 'bx'}" x="${x + .5}" y="${top + .5}" width="${w - 1}" height="${bh - 1}" rx="3"/>`) + TX(x + w / 2, top + bh / 2 + 5, r[1], M + ` class="${on ? 'b on' : 'b'}"`);
          const room = slim ? W - x : w + (i < 3 ? 2 : 0), Q = [...wrap(r[3], room, 1.09).map(t => [t, 'class="k" style="font-weight:600"']), ...wrap(r[4], room).map(t => [t, ''])];
          s += TX(x, top + bh + 19, r[2]); Q.forEach(([t, o], q) => { s += TX(x, top + bh + 38 + q * 18, t, o); });
          const bot = top + bh + 38 + (Q.length - 1) * 18 + 6; end = Math.max(end, bot); yy = bot + 14;
          zone.push({x, y: top - (r[0] ? 36 : 4), w: slim ? W - x : w, h: bot - top + (r[0] ? 36 : 4), i: [a, i]});
          if (!slim && i < 3) { const nx = (A.x[i + 1][0] - 45) * k, ny = top - up + bh; s += `<path class="st" d="M${x + w} ${top}L${nx - 1} ${ny + 1}M${nx - 8} ${ny + .5}L${nx - 1} ${ny + 1}L${nx - 4} ${ny + 7}"/>`; }
        });
        y = end + 26;
      });
      return {H: y - 10, m, s, btns: [], cell(x, yp) { const z = zone.find(q => x >= q.x && x < q.x + q.w && yp >= q.y && yp < q.y + q.h); return z && {i: z.i, box: `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" fill="#00A6A6" opacity=".07"/>`}; }};
    },
    tip(D, [a, i]) { const r = this.sets(D)[a].r[i].map(t => t.replace(/\*/g, '').replace('&amp;', '&')); return [r[1], r[0] && `정부지원: ${r[0]}`.replace('정부지원: 비용', '비용'), `${r[2]} · ${r[3]}`, r[4]].filter(Boolean); }
  };
  return {search, link, net};
};
