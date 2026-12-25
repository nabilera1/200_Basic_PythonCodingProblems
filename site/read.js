/* 안내 원고(pages/00-*.md)를 읽어 보여 주는 화면. 원고를 고쳐 올리면 함께 바뀐다. */
(async function () {
  const ask = new URLSearchParams(location.search).get('p'), g = BOOK.guides.find(([s]) => s === ask) || BOOK.guides[0], box = document.getElementById('doc');
  document.querySelector(`.nav [data-k="${g[0]}"]`)?.classList.add('on');
  document.title = g[1] + ' | 파이썬 200제';
  try {
    const r = await fetch(`../pages/${g[0]}.md`);
    if (!r.ok) throw new Error(r.status);
    box.innerHTML = marked.parse(await r.text());
  } catch (_) { box.innerHTML = `<h1>${g[1]}</h1><p>원고를 불러오지 못했습니다. <a href="${BOOK.repo}/blob/main/pages/${g[0]}.md">깃허브에서 보기</a></p>`; return; }
  box.querySelectorAll('table').forEach((t) => { const w = document.createElement('div'); w.className = 'scroll'; t.replaceWith(w); w.append(t); });
  box.querySelectorAll('pre code').forEach((c) => { c.parentNode.className = 'code'; if (/python/.test(c.className)) c.innerHTML = hljs.highlight(c.textContent, { language: 'python' }).value; });
})();
