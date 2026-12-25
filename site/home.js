/* 첫 화면: 문제판, 이어서 풀기, 기록 */
(function () {
  const $ = (s) => document.querySelector(s), ids = P200.ids;
  mountJudge($('#demo'), 1, { compact: true, start: 'print("Hello World")' });
  const PART = { 기초: ['제1부 기초 100제', '파이썬 문법을 처음 익히는 단계'], 응용: ['제2부 응용 50제', '자료구조와 알고리즘적 사고 입문'], 경시: ['제3부 정보올림피아드 50제', 'KOI 고등부 수준의 실전 문제'] };
  function draw() {
    $('#board').innerHTML = Object.entries(PART).map(([key, [name, desc]]) => {
      const units = BOOK.units.filter((u) => u.part === key), open = units.filter((u) => P200.has(u.start)), rest = units.filter((u) => !P200.has(u.start));
      return `<section class="part p-${key}"><header><h3>${name}</h3><p>${desc}</p></header>
        ${open.length ? `<ul class="units">${open.map((u) => `<li id="u${u.no}"><div><b>${String(u.no).padStart(2, '0')}</b>${u.name}</div><span>${[0, 1, 2, 3, 4].map((i) => { const n = u.start + i, t = BOOK.problems[n].title, d = P200.isSolved(n); return `<a class="cell${d ? ' done' : ''}" href="${P200.url(n)}" title="${t}" aria-label="${n}번 ${t}${d ? ', 통과' : ''}">${P200.pad(n)}</a>`; }).join('')}</span></li>`).join('')}</ul>` : ''}
        ${rest.length ? `<p class="soon"><b>준비 중인 단원</b> ${rest.map((u) => u.name).join(', ')}</p>` : ''}</section>`;
    }).join('');
    const done = ids.filter(P200.isSolved).length, next = ids.find((n) => !P200.isSolved(n));
    $('#count').textContent = done ? `지금 올라온 ${ids.length}문제 가운데 ${done}문제를 통과했습니다.` : `지금 ${ids.length}문제가 올라와 있습니다.`;
    $('#meter').value = done; $('#meter').max = ids.length;
    const go = $('#go');
    go.href = P200.url(next || ids[0]);
    go.textContent = !next ? '처음부터 다시 풀기' : done ? `이어서 풀기: ${P200.pad(next)}. ${BOOK.problems[next].title}` : '001번부터 풀기';
  }
  draw();
  $('#demo').addEventListener('solved', draw);
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
  $('#pick').addEventListener('click', () => { const left = ids.filter((n) => !P200.isSolved(n)), from = left.length ? left : ids; location.href = P200.url(from[Math.floor(Math.random() * from.length)]); });
  const say = (t) => { $('#log-say').textContent = t; };
  $('#save').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([P200.export()], { type: 'application/json' }));
    a.download = 'python200-record.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    say('기록 파일을 내려받았습니다.');
  });
  $('#load').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try { P200.import(await f.text()); draw(); say('기록을 불러왔습니다.'); } catch (_) { say('이 사이트에서 내려받은 기록 파일이 아닙니다.'); }
    e.target.value = '';
  });
  $('#clear').addEventListener('click', () => { if (confirm('푼 기록과 쓴 코드를 모두 지울까요? 되돌릴 수 없습니다.')) { P200.clear(); draw(); say('기록을 지웠습니다.'); } });
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
