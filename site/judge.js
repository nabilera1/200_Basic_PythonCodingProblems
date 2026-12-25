/* 코드 칸과 채점기. mount(자리, 문제번호) 로 어디에나 붙일 수 있다. */
(function () {
  const LIMIT = 10;                  // 입력 하나에 허용하는 시간(초). 브라우저의 파이썬은 Colab보다 느려 넉넉히 둔다
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const norm = (s) => s.replace(/\r/g, '').replace(/^\n+|\n+$/g, '').split('\n').map((l) => l.trimEnd()).join('\n').replace(/^\n+|\n+$/g, '');

  let worker = null, ready = null, wait = null, seq = 0;
  function boot() {
    if (worker) return ready;
    ready = new Promise((ok, no) => {
      try { worker = new Worker(P200.root + 'site/judge-worker.js'); } catch (e) { no(e); return; }
      const fail = () => { kill(); no(new Error('load')); };
      worker.onerror = fail;
      worker.onmessage = ({ data }) => {
        if (data.type === 'ready') ok(); else if (data.type === 'fail') fail(); else if (wait && data.id === wait.id) { const w = wait; wait = null; clearTimeout(w.timer); w.ok(data); }
      };
    });
    return ready;
  }
  function kill(result) {
    if (worker) worker.terminate();
    worker = null; ready = null;
    if (wait) { const w = wait; wait = null; clearTimeout(w.timer); w.ok(result || { kind: 'stop', out: '', err: '' }); }
  }
  async function run(code, input) {
    await boot();
    return new Promise((ok) => {
      const id = ++seq;
      wait = { id, ok, timer: setTimeout(() => kill({ kind: 'time', out: '', err: '' }), LIMIT * 1000) };
      worker.postMessage({ id, code, input });
    });
  }

  // 처음으로 달라지는 줄을 표시해 준다
  function compare(want, got) {
    const a = want.split('\n'), b = got.split('\n');
    const paint = (lines, other) => lines.map((l, i) => (l === other[i] ? esc(l) : `<mark>${esc(l) || '(빈 줄)'}</mark>`)).join('\n');
    return `<div class="cmp"><div><b>기대한 출력</b><pre>${paint(a, b)}</pre></div><div><b>내 출력</b><pre>${got ? paint(b, a) : '<i>출력이 없습니다</i>'}</pre></div></div>`;
  }
  const TIP = {
    EOFError: '입력보다 input()을 더 많이 불렀습니다. 몇 줄이 들어오는지 다시 세어 보세요.',
    ValueError: '글자를 수로 바꾸지 못했을 때 자주 납니다. 한 줄에 여러 값이 있다면 split()이 필요합니다.',
    IndentationError: '들여쓰기 칸 수를 맞춰 보세요.', SyntaxError: '괄호, 따옴표, 콜론(:)이 빠지지 않았는지, 바로 윗줄까지 살펴보세요.',
    NameError: '변수 이름의 철자와 대소문자를 확인하세요.', TypeError: 'input()으로 받은 값은 글자입니다. 계산하기 전에 int()로 바꿨는지 확인하세요.',
    IndexError: '번호는 0부터 시작하고 마지막은 길이보다 1 작습니다.', RecursionError: '함수가 자기를 끝없이 부르고 있습니다. 멈추는 조건을 넣으세요.', ZeroDivisionError: '0으로 나누는 경우가 있습니다.',
  };

  window.mountJudge = function (box, n, opt = {}) {
    const p = BOOK.problems[n], start = opt.start || '';
    box.innerHTML = `<div class="ed"><pre aria-hidden="true"></pre><textarea placeholder="여기에 코드를 쓰세요" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" aria-label="${P200.pad(n)}번 코드 쓰는 곳. 탭 키는 들여쓰기이며, Esc를 누른 뒤 탭을 누르면 다음 칸으로 갑니다."></textarea></div>
      <div class="acts"><button class="btn judge" type="button">채점하기</button><button class="btn ghost try" type="button">실행만 하기</button><button class="btn ghost stop" type="button" hidden>멈추기</button><button class="link reset" type="button">처음부터 다시</button></div>
      <details class="give"${opt.compact ? ' hidden' : ''}><summary>실행할 때 넣을 입력</summary><textarea rows="3" spellcheck="false" aria-label="실행할 때 넣을 입력"></textarea></details>
      <div class="result" aria-live="polite"></div>`;
    const $ = (s) => box.querySelector(s), area = $('.ed textarea'), give = $('.give textarea'), out = $('.result');
    area.value = opt.compact ? start : P200.getCode(n) ?? start;
    give.value = p.examples[0][0];
    const paint = () => { $('.ed pre').innerHTML = hljs.highlight(area.value + '\n', { language: 'python' }).value; };
    paint();
    let timer;
    area.addEventListener('input', () => { paint(); if (!opt.compact) { clearTimeout(timer); timer = setTimeout(() => P200.setCode(n, area.value), 400); } });
    addEventListener('pagehide', () => { if (!opt.compact && area.value !== start) P200.setCode(n, area.value); });
    let leave = false;
    area.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { leave = true; return; }
      const from = area.selectionStart, line = area.value.slice(area.value.lastIndexOf('\n', from - 1) + 1, from);
      const put = (t) => { e.preventDefault(); area.setRangeText(t, from, area.selectionEnd, 'end'); area.dispatchEvent(new Event('input')); };
      if (e.key === 'Tab' && !leave && !e.shiftKey) put('    ');
      else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (!$('.judge').disabled) $('.judge').click(); }
      else if (e.key === 'Enter' && !e.isComposing) put('\n' + line.match(/^ */)[0] + (/:\s*(#.*)?$/.test(line) ? '    ' : ''));   // 들여쓰기 이어 가기
      leave = false;
    });
    const busy = (on) => { $('.judge').disabled = $('.try').disabled = on; $('.stop').hidden = !on; };
    $('.stop').addEventListener('click', () => kill());
    $('.reset').addEventListener('click', () => {
      if (area.value.trim() && area.value !== start && !confirm('쓴 코드를 지우고 처음부터 다시 할까요?')) return;
      area.value = start; paint(); out.replaceChildren(); if (!opt.compact) P200.setCode(n, '');
      area.focus();
    });

    async function work(job) {
      if (!area.value.trim()) { out.innerHTML = '<p class="say no">코드를 먼저 써 보세요.</p>'; area.focus(); return; }
      busy(true);
      out.innerHTML = '<p class="say">' + (worker ? '실행하고 있습니다.' : '파이썬을 준비하고 있습니다. 처음 한 번은 조금 걸립니다.') + '</p>';
      try { await boot(); await job(area.value); } catch (_) { out.innerHTML = '<p class="say no">파이썬을 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 보세요. 계속 안 되면 Colab에서 풀 수 있습니다.</p>'; }
      busy(false);
    }
    const trouble = (r) => ({ stop: '실행을 멈췄습니다.', time: `${LIMIT}초 안에 끝나지 않아 멈췄습니다. 반복이 끝나는 조건을 확인하거나 반복 횟수를 줄여 보세요.`, long: '출력이 너무 길어 멈췄습니다. 반복이 끝나는 조건을 확인하세요.', Crash: '실행 도중 파이썬이 멈췄습니다. 끝없이 자기를 부르는 함수가 없는지 확인하세요.' }[r.kind]);
    const errorBox = (r) => `<pre class="err">${esc(r.err)}</pre>${TIP[r.kind] ? `<p>${TIP[r.kind]}</p>` : ''}`;

    $('.try').addEventListener('click', () => work(async (code) => {
      const r = await run(code, give.value);
      out.innerHTML = `<b>실행 결과</b><pre>${esc(r.out.slice(0, 20000)) || '<i>출력이 없습니다</i>'}</pre>` + (trouble(r) ? `<p class="say no">${trouble(r)}</p>` : r.err ? errorBox(r) : '');
      if (r.kind === 'Crash') kill();
    }));

    $('.judge').addEventListener('click', () => work(async (code) => {
      const total = p.tests.length;
      out.innerHTML = `<p class="say">채점하고 있습니다.</p><ol class="cases">${p.tests.map((t, i) => `<li>${t[2] ? '예제' : '숨은 테스트'} ${i + 1}</li>`).join('')}</ol><div class="why"></div>`;
      const items = [...out.querySelectorAll('.cases li')], why = $('.why');
      let ok = 0, told = false;
      for (let i = 0; i < total; i++) {
        const [input, want, shown] = p.tests[i], r = await run(code, input), got = norm(r.out), pass = !r.kind && got === norm(want);
        items[i].className = pass ? 'ok' : 'bad';
        items[i].append(pass ? ' 통과' : r.kind === 'time' ? ' 시간 초과' : r.kind === 'stop' ? ' 멈춤' : r.kind === 'long' ? ' 출력 초과' : r.err ? ' 실행 오류' : ' 틀림');
        if (pass) { ok++; continue; }
        if (!told) {                  // 처음 틀린 것 하나만 자세히 보여 준다
          told = true;
          const name = `${shown ? '예제' : '숨은 테스트'} ${i + 1}`;
          why.innerHTML = `<h3>${name}부터 살펴보세요</h3>` + (input ? `<b>넣은 입력</b><pre>${esc(input.slice(0, 400))}</pre>` : '')
            + (trouble(r) ? `<p>${trouble(r)}</p>` : r.err ? errorBox(r) : compare(norm(want), got)
              + (/input\(\s*[rf]?["']/.test(code) ? '<p>input() 안의 안내 문구도 출력으로 채점됩니다. 괄호 안을 비워 보세요.</p>' : got.replace(/\s/g, '') === norm(want).replace(/\s/g, '') ? '<p>내용은 맞고 띄어쓰기나 줄바꿈만 다릅니다.</p>' : ''));
        }
        if (['time', 'stop', 'Crash'].includes(r.kind)) { if (r.kind === 'Crash') kill(); items.slice(i + 1).forEach((x) => x.append(' 채점하지 않음')); break; }
      }
      const say = $('.say');
      say.className = 'say ' + (ok === total ? 'yes' : 'no');
      say.textContent = ok === total ? `${P200.pad(n)}번 통과! 테스트 ${total}개를 모두 맞혔습니다.` : `테스트 ${total}개 중 ${ok}개를 통과했습니다.`;
      if (ok === total) { P200.solve(n); box.dispatchEvent(new CustomEvent('solved', { bubbles: true })); }
    }));
  };
})();
