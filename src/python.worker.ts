type PyodideInstance = {
    runPythonAsync: (code: string) => Promise<unknown>;
    setStdout: (opts: { write: (buffer: Uint8Array) => number }) => void;
    setStderr: (opts: { write: (buffer: Uint8Array) => number }) => void;
};

type Check =
    | { type: 'output'; expectedStdout: string; comparison: 'exact' | 'trim' }
    | { type: 'ast'; requireNodes?: string[]; forbidNodes?: string[] }
    | { type: 'function'; functionName: string; cases: { args: unknown[]; expected: unknown }[] };

type AstResult = { nodes: string[]; error?: string };
type FunctionResult = { cases: { ok: boolean; value?: unknown; error?: string }[] };

const PYODIDE_URL = '/pyodide/';
const decoder = new TextDecoder();

let pyodide: PyodideInstance | null = null;

async function initPyodide() {
    try {
        const mod: {
            loadPyodide: (opts: { indexURL: string }) => Promise<PyodideInstance>;
        } = await import(/* @vite-ignore */ `${PYODIDE_URL}pyodide.mjs`);

        pyodide = await mod.loadPyodide({ indexURL: PYODIDE_URL });

        self.postMessage({ type: 'ready' });
    } catch (err) {
        self.postMessage({
            type: 'error',
            message: err instanceof Error ? err.message : String(err),
        });
    }
}

const pyodideReadyPromise = initPyodide();

type IncomingMessage = { type: 'run'; code: string; checks: Check[] };

function toB64(s: string): string {
    const bytes = new TextEncoder().encode(s);
    let binary = '';
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary);
}

function buildValidatorScript(code: string, checks: Check[]): string {
    const payloadB64 = toB64(JSON.stringify({ code, checks }));
    return `
import ast, base64, json
_p = json.loads(base64.b64decode("${payloadB64}").decode("utf-8"))
_code = _p["code"]
_checks = _p["checks"]
_ast = {}
_func = {}

for _i, _c in enumerate(_checks):
    if _c["type"] == "ast":
        try:
            _tree = ast.parse(_code)
            _nodes = sorted({type(_n).__name__ for _n in ast.walk(_tree)})
            _ast[_i] = {"nodes": _nodes}
        except SyntaxError as _e:
            _ast[_i] = {"nodes": [], "error": str(_e)}
    elif _c["type"] == "function":
        _cases = []
        for _case in _c["cases"]:
            try:
                _f = globals().get(_c["functionName"])
                if not callable(_f):
                    _cases.append({"ok": False, "error": "функция " + _c["functionName"] + " не определена"})
                else:
                    _r = _f(*_case["args"])
                    _cases.append({"ok": True, "value": _r})
            except Exception as _e:
                _cases.append({"ok": False, "error": str(_e)})
        _func[_i] = {"cases": _cases}

_result = json.dumps({"ast": _ast, "function": _func}, default=str)
_result
`;
}

self.onmessage = async (event: MessageEvent<IncomingMessage>) => {
    const { type, code, checks } = event.data;
    if (type !== 'run') return;

    await pyodideReadyPromise;

    if (!pyodide) {
        self.postMessage({
            type: 'result',
            success: false,
            stdout: '',
            stderr: '',
            error: 'Pyodide не загружен. Проверьте консоль браузера.',
            pyResults: { ast: {}, function: {} },
        });
        return;
    }

    let stdout = '';
    let stderr = '';

    pyodide.setStdout({ write: (buffer) => { stdout += decoder.decode(buffer); return buffer.length; } });
    pyodide.setStderr({ write: (buffer) => { stderr += decoder.decode(buffer); return buffer.length; } });

    try {
        await pyodide.runPythonAsync(code);
    } catch (error) {
        self.postMessage({
            type: 'result',
            success: false,
            stdout,
            stderr,
            error: error instanceof Error ? error.message : String(error),
            pyResults: { ast: {}, function: {} },
        });
        return;
    }

    const needsPython = checks.some((c) => c.type === 'ast' || c.type === 'function');
    let pyResults: { ast: Record<number, AstResult>; function: Record<number, FunctionResult> } = { ast: {}, function: {} };
    if (needsPython) {
        try {
            const raw = await pyodide.runPythonAsync(buildValidatorScript(code, checks));
            pyResults = JSON.parse(String(raw)) as typeof pyResults;
        } catch {
            pyResults = { ast: {}, function: {} };
        }
    }

    self.postMessage({ type: 'result', success: true, stdout, stderr, pyResults });
};

export { };