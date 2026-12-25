/* 문제 푸는 화면 */
(function () {
  const asked = Number(new URLSearchParams(location.search).get('n')), n = P200.has(asked) ? asked : P200.ids[0];
  const p = BOOK.problems[n], u = P200.unit(n), k = P200.ids.indexOf(n), prev = P200.ids[k - 1], next = P200.ids[k + 1];
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])), md = (s) => marked.parse(s);
  document.title = `${P200.pad(n)}. ${p.title} | 파이썬 200제`;
  const many = p.examples.length > 1;
  document.getElementById('solve').innerHTML = `
    <article class="q">
      <nav class="unit" aria-label="이 단원의 문제"><a href="../index.html#u${u.no}">${String(u.no).padStart(2, '0')}. ${u.name}</a><span>${[0, 1, 2, 3, 4].map((i) => { const x = u.start + i; return P200.has(x) ? `<a href="${P200.url(x)}" class="cell${P200.isSolved(x) ? ' done' : ''}"${x === n ? ' aria-current="page"' : ''} aria-label="${x}번 ${BOOK.problems[x].title}${P200.isSolved(x) ? ', 통과' : ''}">${P200.pad(x)}</a>` : ''; }).join('')}</span></nav>
      <h1><small>${P200.pad(n)}</small>${p.title}</h1>
      <div class="story">${md(p.story)}</div>
      <h2>문제</h2>${md(p.task)}
      ${p.constraints ? `<p class="limit"><b>제한</b> ${marked.parseInline(p.constraints)}</p>` : ''}
      ${p.examples.map(([i, o], j) => `<div class="ex${i ? '' : ' one'}">${i ? `<div><b>예제 입력${many ? ' ' + (j + 1) : ''}</b><pre>${esc(i)}</pre></div>` : ''}<div><b>예제 출력${many ? ' ' + (j + 1) : ''}</b><pre>${esc(o)}</pre></div></div>`).join('')}
      <details><summary>힌트 보기</summary>${md(p.hint)}</details>
      <details><summary>정답과 해설 보기</summary><p class="limit">채점을 통과한 뒤에 펼쳐서 내 풀이와 비교해 보기를 권합니다.</p><pre class="code"><code>${hljs.highlight(p.solution, { language: 'python' }).value}</code></pre>${md(p.explanation)}</details>
    </article>
    <section class="work" aria-label="코드 쓰고 채점하기"><div id="judge"></div><p class="after" hidden></p></section>`;
  mountJudge(document.getElementById('judge'), n);
  document.querySelectorAll('.q .story ~ pre code').forEach((c) => c.classList.add('plain'));
  const after = document.querySelector('.after');
  document.getElementById('judge').addEventListener('solved', () => {
    document.querySelector('.unit [aria-current]').classList.add('done');
    after.hidden = false;
    after.innerHTML = next ? `<a class="btn" href="${P200.url(next)}">다음 문제: ${P200.pad(next)}. ${BOOK.problems[next].title}</a>` : '<a class="btn" href="../index.html#problems">지금까지 올라온 문제를 끝까지 왔습니다</a>';
  });
  document.getElementById('pager').innerHTML = `${prev ? `<a href="${P200.url(prev)}"><small>이전</small>${P200.pad(prev)}. ${BOOK.problems[prev].title}</a>` : '<span></span>'}<a href="${u.colab}" target="_blank" rel="noopener"><small>구글 계정이 있다면</small>이 단원을 Colab에서 풀기</a>${next ? `<a href="${P200.url(next)}"><small>다음</small>${P200.pad(next)}. ${BOOK.problems[next].title}</a>` : '<span></span>'}`;
})();
