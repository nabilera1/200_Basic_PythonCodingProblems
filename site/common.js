/* 모든 화면이 함께 쓰는 것: 머리글, 바닥글, 푼 기록 */
(function () {
  const root = document.body.dataset.root || '', page = document.body.dataset.page || '';
  const has = (n) => Boolean(BOOK.problems[n]);

  // ---- 기록: 지금 쓰는 브라우저에만 남는다. 막혀 있으면 이 화면에서만 기억한다
  const KEY = 'py200';
  let data = { solved: {}, code: {} };
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.solved && d.code) data = d; } catch (_) { /* 처음이거나 저장이 막힘 */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (_) { /* 저장이 막힌 브라우저 */ } };
  window.P200 = {
    root, has,
    pad: (n) => String(n).padStart(3, '0'),
    url: (n) => `${root}site/solve.html?n=${n}`,
    ids: Object.keys(BOOK.problems).map(Number).sort((a, b) => a - b),
    unit: (n) => BOOK.units.find((u) => n >= u.start && n < u.start + 5),
    isSolved: (n) => Boolean(data.solved[n]),
    solve(n) { if (!data.solved[n]) { data.solved[n] = new Date().toISOString().slice(0, 10); save(); } },
    getCode: (n) => data.code[n],
    setCode(n, c) { if (c) data.code[n] = c; else delete data.code[n]; save(); },
    export: () => JSON.stringify({ book: KEY, ...data }, null, 1),
    import(text) {
      const d = JSON.parse(text);
      if (d.book !== KEY || typeof d.solved !== 'object' || typeof d.code !== 'object') throw new Error('다른 파일');
      for (const n of P200.ids) {
        if (typeof d.solved[n] === 'string') data.solved[n] ||= d.solved[n].slice(0, 10);
        if (typeof d.code[n] === 'string') data.code[n] = d.code[n];
      }
      save();
    },
    clear() { data = { solved: {}, code: {} }; try { localStorage.removeItem(KEY); } catch (_) { /* 저장이 막힌 브라우저 */ } },
  };

  const menu = [['home', '문제', root + 'index.html#problems'], ...BOOK.guides.map(([slug, title]) => [slug, title, `${root}site/read.html?p=${slug}`])];
  const header = document.createElement('header');
  header.className = 'top';
  header.innerHTML = `<div class="wrap"><a class="brand" href="${root}index.html"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#B01349"/><g fill="#FFC2D1"><rect x="6" y="6" width="9" height="9" rx="2"/><rect x="17" y="6" width="9" height="9" rx="2" fill="#fff"/><rect x="6" y="17" width="9" height="9" rx="2" fill="#fff"/><rect x="17" y="17" width="9" height="9" rx="2" opacity=".45"/></g></svg>파이썬 200제</a>
    <button class="menu-btn" type="button" aria-expanded="false">메뉴</button>
    <nav class="nav" aria-label="주 메뉴">${menu.map(([k, t, h]) => `<a href="${h}"${k === page ? ' class="on" aria-current="page"' : ''} data-k="${k}">${t}</a>`).join('')}</nav>
    <button class="theme-btn" type="button" aria-label="밝은 화면과 어두운 화면 바꾸기" title="밝은 화면/어두운 화면"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/></svg></button></div>`;
  document.body.prepend(header);
  const btn = header.querySelector('.menu-btn'), nav = header.querySelector('.nav');
  btn.addEventListener('click', () => btn.setAttribute('aria-expanded', nav.classList.toggle('open')));
  header.querySelector('.theme-btn').addEventListener('click', () => {
    const el = document.documentElement;
    el.dataset.theme = el.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('py200-theme', el.dataset.theme); } catch (_) { /* 저장이 막힌 브라우저 */ }
  });
  const footer = document.createElement('footer');
  footer.className = 'foot';
  footer.innerHTML = `<div class="wrap"><div>김동균(nabilera1@naver.com)<br>웹사이트 : <a href="https://teacher.wikidocs.net/">teacher.wikidocs.net</a><br>블로그 : <a href="https://blog.naver.com/nabilera1">blog.naver.com/nabilera1</a></div>
    <div class="foot-links"><a href="${BOOK.repo}">깃허브 저장소</a><a href="${BOOK.repo}/archive/refs/heads/main.zip">전체 자료 내려받기(zip)</a></div></div>`;
  document.body.append(footer);
})();
