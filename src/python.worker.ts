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

function buildAstScript(code: string): string {
    const b64 = toB64(code);
    return `
import ast, base64, json
_code = base64.b64decode("${b64}").decode("utf-8")
_result = None
try:
    _tree = ast.parse(_code)
    _nodes = sorted({type(_n).__name__ for _n in ast.walk(_tree)})
    _result = json.dumps({"nodes": _nodes})
except SyntaxError as _e:
    _result = json.dumps({"nodes": [], "error": str(_e)})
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

    const pyResults: { ast: Record<number, AstResult>; function: Record<number, FunctionResult> } = { ast: {}, function: {} };
    const astIndices = checks.flatMap((c, i) => (c.type === 'ast' ? [i] : []));
    if (astIndices.length > 0) {
        try {
            const raw = await pyodide.runPythonAsync(buildAstScript(code));
            const parsed = JSON.parse(String(raw)) as AstResult;
            for (const i of astIndices) pyResults.ast[i] = parsed;
        } catch {
            for (const i of astIndices) pyResults.ast[i] = { nodes: [], error: 'не удалось проанализировать' };
        }
    }

    self.postMessage({ type: 'result', success: true, stdout, stderr, pyResults });
};

export { };