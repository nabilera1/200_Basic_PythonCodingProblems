/* 브라우저 안에서 파이썬 3.12를 실행하는 일꾼. judge.js 가 부른다. 한 번에 한 입력만 실행한다. */
const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
const RUNNER = `
import sys, io, json, traceback

class _TooLong(BaseException):
    pass

class _Out(io.TextIOBase):
    """출력을 모으되, 끝없이 출력하면 멈춘다"""
    def __init__(self):
        self.parts, self.size = [], 0
    def writable(self):
        return True
    def write(self, s):
        self.parts.append(s)
        self.size += len(s)
        if self.size > 200000:
            raise _TooLong
        return len(s)

def _run(code, text):
    out, err, kind = _Out(), "", ""
    old = sys.stdin, sys.stdout, sys.stderr
    sys.stdin, sys.stdout, sys.stderr = io.StringIO(text + "\\n"), out, out
    try:
        exec(compile(code, "내 코드", "exec"), {"__name__": "__main__"})
    except SystemExit:
        pass
    except _TooLong:
        kind = "long"
    except BaseException as e:
        kind = type(e).__name__
        tb = e.__traceback__
        while tb and tb.tb_frame.f_code.co_filename != "내 코드":
            tb = tb.tb_next
        err = "".join(traceback.format_exception(type(e), e, tb, limit=-6)).strip()
    finally:
        sys.stdin, sys.stdout, sys.stderr = old
    return json.dumps({"out": "".join(out.parts)[:200000], "err": err, "kind": kind})
`;
let py;
const loading = (async () => { importScripts(PYODIDE + 'pyodide.js'); py = await loadPyodide({ indexURL: PYODIDE }); py.runPython(RUNNER); })();
loading.then(() => postMessage({ type: 'ready' }), () => postMessage({ type: 'fail' }));
onmessage = async ({ data }) => {
  try {
    await loading;
    if (/\bhashlib\b/.test(data.code) && !py.loadedPackages.hashlib) await py.loadPackage('hashlib');
    await py.loadPackagesFromImports(data.code);
    const f = py.globals.get('_run'), r = f(data.code, data.input);
    f.destroy();
    postMessage({ type: 'done', id: data.id, ...JSON.parse(r) });
  } catch (e) { postMessage({ type: 'done', id: data.id, out: '', err: String(e.message || e).slice(-600), kind: 'Crash' }); }
};
