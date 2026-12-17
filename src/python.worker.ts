type PyodideInstance = {
    runPythonAsync: (code: string) => Promise<unknown>;
    setStdout: (opts: { write: (buffer: Uint8Array) => number }) => void;
    setStderr: (opts: { write: (buffer: Uint8Array) => number }) => void;
    setStdin: (opts: { stdin: () => string | null }) => void;
    loadPackage: (pkg: string) => Promise<void>;
    FS: { writeFile: (path: string, data: Uint8Array) => void };
};

type Check =
    | { type: 'output'; expectedStdout: string; comparison: 'exact' | 'trim' }
    | { type: 'ast'; requireNodes?: string[]; forbidNodes?: string[]; forbidLiterals?: unknown[] }
    | { type: 'function'; functionName: string; cases: { args: unknown[]; expected: unknown }[] }
    | { type: 'regex'; pattern: string; flags?: string }
    | { type: 'json'; expected: unknown }
    | { type: 'contains'; substring: string; caseSensitive?: boolean };

type AstResult = { nodes: string[]; literals?: unknown[]; error?: string };
type FunctionResult = { cases: { ok: boolean; value?: unknown; error?: string }[] };
type CustomVerdict = { passed: boolean; message?: string };
type ImageResult = { label: string; base64: string };

const PYODIDE_URL = '/pyodide/';
const decoder = new TextDecoder();

let pyodide: PyodideInstance | null = null;

const PYQT6_STUB = `
import sys, types

class _Signal:
    def __init__(self):
        self._slots = []
    def connect(self, slot):
        self._slots.append(slot)
    def emit(self, *args):
        for slot in list(self._slots):
            try:
                slot(*args)
            except TypeError:
                slot()

class QApplication:
    def __init__(self, argv=None): pass
    def exec(self): return 0
    def exec_(self): return 0

class QWidget:
    def __init__(self, parent=None): pass
    def setLayout(self, layout): pass
    def setCentralWidget(self, widget): pass
    def show(self): pass

class QMainWindow(QWidget):
    def __init__(self, parent=None):
        super().__init__(parent)
        self._title = ''
    def setWindowTitle(self, title): self._title = title
    def windowTitle(self): return self._title

class QVBoxLayout:
    def __init__(self, parent=None): self.widgets = []
    def addWidget(self, w): self.widgets.append(w)

class QPushButton(QWidget):
    def __init__(self, text='', parent=None):
        super().__init__(parent)
        self._text = text
        self.clicked = _Signal()
    def setText(self, t): self._text = t
    def text(self): return self._text
    def click(self): self.clicked.emit()

class QLabel(QWidget):
    def __init__(self, text='', parent=None):
        super().__init__(parent)
        self._text = text
    def setText(self, t): self._text = t
    def text(self): return self._text

class QLineEdit(QWidget):
    def __init__(self, text='', parent=None):
        super().__init__(parent)
        self._text = text
    def setText(self, t): self._text = t
    def text(self): return self._text

class QCheckBox(QWidget):
    def __init__(self, text='', parent=None):
        super().__init__(parent)
        self._text = text
        self._checked = False
        self.stateChanged = _Signal()
    def isChecked(self): return self._checked
    def setChecked(self, v):
        self._checked = bool(v)
        self.stateChanged.emit(int(self._checked))
    def text(self): return self._text

class QRadioButton(QCheckBox):
    def __init__(self, text='', parent=None):
        super().__init__(text, parent)
        self.toggled = _Signal()
    def setChecked(self, v):
        self._checked = bool(v)
        self.toggled.emit(self._checked)
    def setAutoExclusive(self, v): pass

class QSlider(QWidget):
    def __init__(self, orientation=None, parent=None):
        super().__init__(parent)
        self._value = 0
        self.valueChanged = _Signal()
    def value(self): return self._value
    def setValue(self, v):
        self._value = int(v)
        self.valueChanged.emit(self._value)

class QMessageBox(QWidget):
    class StandardButton:
        Yes = 1
        No = 2
        Ignore = 3
        Ok = 4
    _next_result = None
    def __init__(self, parent=None):
        super().__init__(parent)
        self._title = ''
        self._text = ''
        self._buttons = 0
    def setWindowTitle(self, t): self._title = t
    def setText(self, t): self._text = t
    def setStandardButtons(self, b): self._buttons = b
    def exec(self):
        if QMessageBox._next_result is not None:
            res = QMessageBox._next_result
            QMessageBox._next_result = None
            return res
        return QMessageBox.StandardButton.Ok
    def show(self): pass

pyqt6 = types.ModuleType('PyQt6')
qt_widgets = types.ModuleType('PyQt6.QtWidgets')
for _name in ['QApplication','QMainWindow','QVBoxLayout','QWidget','QPushButton','QLabel','QLineEdit','QCheckBox','QRadioButton','QSlider','QMessageBox']:
    setattr(qt_widgets, _name, globals()[_name])
pyqt6.QtWidgets = qt_widgets
sys.modules['PyQt6'] = pyqt6
sys.modules['PyQt6.QtWidgets'] = qt_widgets
`;

async function initPyodide() {
    try {
        const mod: {
            loadPyodide: (opts: { indexURL: string }) => Promise<PyodideInstance>;
        } = await import(/* @vite-ignore */ `${PYODIDE_URL}pyodide.mjs`);

        pyodide = await mod.loadPyodide({ indexURL: PYODIDE_URL });
        await pyodide.runPythonAsync(`
import builtins, sys
if not hasattr(builtins, 'exit'):
    builtins.exit = sys.exit
if not hasattr(builtins, 'quit'):
    builtins.quit = sys.exit
`);
        self.postMessage({ type: 'ready' });
    } catch (err) {
        self.postMessage({
            type: 'error',
            message: err instanceof Error ? err.message : String(err),
        });
    }
}

const pyodideReadyPromise = initPyodide();

type IncomingMessage =
    | {
        type: 'run';
        code: string;
        checks?: Check[];
        validator?: string;
        stdin?: string;
        packages?: string[];
        sampleFiles?: Record<string, string>;
    }
    | {
        type: 'run-interactive';
        requestId: number;
        code: string;
        kind: 'stdout' | 'image' | 'plot';
    };

function toB64(s: string): string {
    const bytes = new TextEncoder().encode(s);
    let binary = '';
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary);
}

function setupStdin(stdinString: string) {
    const normalized = (stdinString ?? '').replace(/\r\n/g, '\n');
    let lines: string[] = [];

    if (normalized.length > 0) {
        lines = normalized.split('\n');
        if (normalized.endsWith('\n')) {
            lines.pop();
        }
    }

    let index = 0;

    pyodide!.setStdin({
        stdin: () => {
            if (index < lines.length) {
                return lines[index++] + '\n';
            }
            return null;
        },
    });
}

async function collectImages(): Promise<ImageResult[]> {
    try {
        const script = `
import base64, glob, io, json, sys
from PIL import Image

def _collect_images():
    if '/tmp/result.png' in glob.glob('/tmp/result.png'):
        try:
            _img = Image.open('/tmp/result.png')
            _buf = io.BytesIO()
            _img.save(_buf, format='PNG')
            return [{'label': '/tmp/result.png', 'base64': base64.b64encode(_buf.getvalue()).decode()}]
        except Exception:
            pass

    if 'matplotlib.pyplot' in sys.modules:
        try:
            import matplotlib.pyplot as plt
            if plt.get_fignums():
                _fig = plt.gcf()
                _buf = io.BytesIO()
                _fig.savefig(_buf, format='PNG', bbox_inches='tight')
                _b64 = base64.b64encode(_buf.getvalue()).decode()
                plt.close('all')
                return [{'label': '/tmp/plot.png', 'base64': _b64}]
        except Exception:
            pass

    _showed = sorted(glob.glob('/tmp/showed_*.png'))
    if _showed:
        try:
            _img = Image.open(_showed[-1])
            _buf = io.BytesIO()
            _img.save(_buf, format='PNG')
            return [{'label': _showed[-1], 'base64': base64.b64encode(_buf.getvalue()).decode()}]
        except Exception:
            pass

    _others = [
        p for p in sorted(glob.glob('/tmp/*.png') + glob.glob('/tmp/*.jpg'))
        if p != '/tmp/input.png'
    ]
    if _others:
        try:
            _img = Image.open(_others[-1])
            _buf = io.BytesIO()
            _img.save(_buf, format='PNG')
            return [{'label': _others[-1], 'base64': base64.b64encode(_buf.getvalue()).decode()}]
        except Exception:
            pass

    return []

json.dumps(_collect_images())
`;
        const raw = await pyodide!.runPythonAsync(script);
        return JSON.parse(String(raw)) as ImageResult[];
    } catch {
        return [];
    }
}

function buildValidatorScript(code: string, checks: Check[], stdin: string): string {
    const payloadB64 = toB64(JSON.stringify({ code, checks, stdin }));
    return `
import ast, base64, json, re
_p = json.loads(base64.b64decode("${payloadB64}").decode("utf-8"))
_code = _p["code"]
_checks = _p["checks"]
_stdin_lines = _p.get("stdin", "").splitlines()
_ast = {}
_func = {}
_resolved = {}

def _sub_stdin(m):
    idx = int(m.group(1))
    if 0 <= idx < len(_stdin_lines):
        return _stdin_lines[idx]
    return ""

def _sub_expr(m):
    expr = m.group(1).strip()
    try:
        val = eval(expr, {
            "__builtins__": {
                "int": int,
                "float": float,
                "str": str,
                "len": len,
                "sum": sum,
                "abs": abs,
                "min": min,
                "max": max,
                "round": round,
                "list": list,
                "set": set,
                "tuple": tuple,
                "dict": dict,
                "bool": bool,
                "range": range,
            },
            "stdin": _stdin_lines,
        })
        return str(val)
    except Exception as e:
        return "{ERROR:" + str(e) + "}"

for _i, _c in enumerate(_checks):
    if _c["type"] == "output":
        _tpl = _c.get("expectedStdout", "")
        if "{" in _tpl:
            _t = re.sub(r"\\{stdin:(\\d+)\\}", _sub_stdin, _tpl)
            _t = re.sub(r"\\{=(.*?)\\}", _sub_expr, _t, flags=re.DOTALL)
            _resolved[_i] = _t
    elif _c["type"] == "ast":
        try:
            _tree = ast.parse(_code)
            _nodes = sorted({type(_n).__name__ for _n in ast.walk(_tree)})
            _literals = [_n.value for _n in ast.walk(_tree) if isinstance(_n, ast.Constant)]
            _ast[_i] = {"nodes": _nodes, "literals": _literals}
        except SyntaxError as _e:
            _ast[_i] = {"nodes": [], "literals": [], "error": str(_e)}
    elif _c["type"] == "function":
        _cases = []
        for _case in _c["cases"]:
            try:
                _f = globals().get(_c["functionName"])
                if not callable(_f):
                    _cases.append({"ok": False, "error": "функция " + _c["functionName"] + " не определена"})
                else:
                    _cases.append({"ok": True, "value": _f(*_case["args"])})
            except Exception as _e:
                _cases.append({"ok": False, "error": str(_e)})
        _func[_i] = {"cases": _cases}

json.dumps({"ast": _ast, "function": _func, "resolvedOutput": _resolved}, default=str)
`;
}

async function runWithValidator(code: string, validator: string, stdin: string) {
    const payloadB64 = toB64(JSON.stringify({ code, validator, stdin }));
    const wrapper = `
import base64, io, json, sys

_p = json.loads(base64.b64decode("${payloadB64}").decode("utf-8"))
_ns = {"__name__": "__student__"}
_buf = io.StringIO()
_old = sys.stdout
sys.stdout = _buf

_exec_err = None
try:
    exec(compile(_p["code"], "<student>", "exec"), _ns)
except SystemExit as _e:
    if _e.code not in (0, None):
        _exec_err = "SystemExit: " + str(_e.code)
except BaseException as _e:
    _exec_err = type(_e).__name__ + ": " + str(_e)
finally:
    sys.stdout = _old

_stdout = _buf.getvalue()

if _exec_err is not None:
    _result = {"execError": _exec_err, "stdout": _stdout, "verdict": None}
else:
    _ns["STUDENT_CODE"] = _p["code"]
    _ns["STDOUT"] = _stdout
    _ns["_TASK_STDIN"] = _p.get("stdin", "")
    _ns["VALIDATOR_RESULT"] = {"passed": False, "message": "валидатор не вернул результат"}
    try:
        exec(compile(_p["validator"], "<validator>", "exec"), _ns)
        _result = {"execError": None, "stdout": _stdout, "verdict": _ns["VALIDATOR_RESULT"]}
    except BaseException as _e:
        _result = {"execError": None, "stdout": _stdout, "verdict": {"passed": False, "message": "Ошибка валидатора: " + type(_e).__name__ + ": " + str(_e)}}

json.dumps(_result)
`;
    const raw = await pyodide!.runPythonAsync(wrapper);
    return JSON.parse(String(raw)) as {
        execError: string | null;
        stdout: string;
        verdict: CustomVerdict | null;
    };
}

self.onmessage = async (event: MessageEvent<IncomingMessage>) => {
    const data = event.data;

    await pyodideReadyPromise;

    if (!pyodide) {
        if (data.type === 'run') {
            self.postMessage({
                type: 'result',
                success: false,
                stdout: '',
                stderr: '',
                error: 'Pyodide не загружен.',
                pyResults: { ast: {}, function: {} },
                customVerdict: null,
                images: [],
            });
        } else if (data.type === 'run-interactive') {
            self.postMessage({
                type: 'result',
                requestId: data.requestId,
                result: { error: 'Pyodide не загружен.' },
            });
        }
        return;
    }

    if (data.type === 'run-interactive') {
        const { requestId, code, kind } = data;

        if (kind === 'stdout') {
            let stdout = '';
            let stderr = '';
            setupStdin('');
            pyodide.setStdout({ write: (buffer) => { stdout += decoder.decode(buffer); return buffer.length; } });
            pyodide.setStderr({ write: (buffer) => { stderr += decoder.decode(buffer); return buffer.length; } });

            try {
                await pyodide.runPythonAsync(code);
                self.postMessage({
                    type: 'result',
                    requestId,
                    result: { kind: 'stdout', stdout, stderr, error: null },
                });
            } catch (e) {
                self.postMessage({
                    type: 'result',
                    requestId,
                    result: { kind: 'stdout', stdout: '', stderr: '', error: String(e) },
                });
            }
            return;
        }

        if (kind === 'image') {
            setupStdin('');
            await pyodide.loadPackage('pillow');
            const payloadB64 = toB64(code);
            const script = `
import io, base64, json
from PIL import Image
_ns = {}
try:
    exec(compile(base64.b64decode("${payloadB64}").decode("utf-8"), "<student>", "exec"), _ns)
    img = _ns.get("image")
    if not isinstance(img, Image.Image):
        _r = {"error": "Переменная image должна быть PIL.Image"}
    else:
        buf = io.BytesIO()
        img.save(buf, format="PNG")
        _r = {"base64": base64.b64encode(buf.getvalue()).decode(), "error": None}
except BaseException as e:
    _r = {"error": type(e).__name__ + ": " + str(e)}
json.dumps(_r)
`;
            const raw = await pyodide.runPythonAsync(script);
            const parsed = JSON.parse(String(raw));
            self.postMessage({ type: 'result', requestId, result: { kind: 'image', ...parsed } });
            return;
        }

        if (kind === 'plot') {
            setupStdin('');
            await pyodide.loadPackage('matplotlib');
            await pyodide.runPythonAsync(`
import matplotlib
matplotlib.use('AGG')
import matplotlib.pyplot as plt
plt.close('all')
`);
            const payloadB64 = toB64(code);
            const script = `
import matplotlib
matplotlib.use('AGG')
import matplotlib.pyplot as plt
import io, base64, json
_ns = {}
try:
    plt.close('all')
    exec(compile(base64.b64decode("${payloadB64}").decode("utf-8"), "<student>", "exec"), _ns)
    if not plt.get_fignums():
        _r = {"error": "Код не создал ни одного графика (забудь plt.show(), просто вызови plt.plot)"}
    else:
        buf = io.BytesIO()
        plt.savefig(buf, format='PNG')
        plt.close('all')
        _r = {"base64": base64.b64encode(buf.getvalue()).decode(), "error": None}
except BaseException as e:
    _r = {"error": type(e).__name__ + ": " + str(e)}
json.dumps(_r)
`;
            const raw = await pyodide.runPythonAsync(script);
            const parsed = JSON.parse(String(raw));
            self.postMessage({ type: 'result', requestId, result: { kind: 'plot', ...parsed } });
            return;
        }

        return;
    }

    if (data.type === 'run') {
        const {
            code,
            checks = [],
            validator,
            stdin = '',
            packages = [],
            sampleFiles = {},
        } = data;

        for (const pkg of packages) {
            if (pkg === 'pyqt6-stub') continue;
            await pyodide.loadPackage(pkg);
        }

        if (packages.includes('matplotlib')) {
            await pyodide.runPythonAsync(`
import matplotlib
matplotlib.use('AGG')
import matplotlib.pyplot as plt
plt.close('all')
`);
        }

        if (packages.includes('pyqt6-stub')) {
            await pyodide.runPythonAsync(PYQT6_STUB);
        }

        if (packages.includes('pillow')) {
            await pyodide.runPythonAsync("import os; os.makedirs('/tmp', exist_ok=True)");
            try {
                const resp = await fetch('/samples/input.png');
                if (resp.ok) {
                    const buf = new Uint8Array(await resp.arrayBuffer());
                    pyodide.FS.writeFile('/tmp/input.png', buf);
                }
            } catch {
                // fallback ниже
            }
            await pyodide.runPythonAsync(`
import os
from PIL import Image
if not os.path.exists('/tmp/input.png'):
    Image.new('RGB', (120, 80), 'blue').save('/tmp/input.png')
def _patched_show(self, title=None):
    n = 1
    while os.path.exists(f'/tmp/showed_{n}.png'):
        n += 1
    self.save(f'/tmp/showed_{n}.png')
Image.Image.show = _patched_show
`);
        }

        if (Object.keys(sampleFiles).length > 0) {
            const payloadB64 = toB64(JSON.stringify(sampleFiles));
            await pyodide.runPythonAsync(`
import base64, json
_files = json.loads(base64.b64decode("${payloadB64}").decode("utf-8"))
for _name, _content in _files.items():
    with open(_name, 'w', encoding='utf-8') as _f:
        _f.write(_content)
`);
        }

        setupStdin(stdin);

        if (validator) {
            try {
                const r = await runWithValidator(code, validator, stdin);
                const images = await collectImages();
                self.postMessage({
                    type: 'result',
                    success: r.execError === null,
                    stdout: r.stdout,
                    stderr: '',
                    error: r.execError ?? undefined,
                    pyResults: { ast: {}, function: {} },
                    customVerdict: r.verdict,
                    images,
                });
            } catch (err) {
                self.postMessage({
                    type: 'result',
                    success: false,
                    stdout: '',
                    stderr: '',
                    error: err instanceof Error ? err.message : String(err),
                    pyResults: { ast: {}, function: {} },
                    customVerdict: null,
                    images: [],
                });
            }
            return;
        }

        let stdout = '';
        let stderr = '';
        pyodide.setStdout({ write: (buffer) => { stdout += decoder.decode(buffer); return buffer.length; } });
        pyodide.setStderr({ write: (buffer) => { stderr += decoder.decode(buffer); return buffer.length; } });

        try {
            await pyodide.runPythonAsync(code);
        } catch (error) {
            const images = await collectImages();
            self.postMessage({
                type: 'result',
                success: false,
                stdout,
                stderr,
                error: error instanceof Error ? error.message : String(error),
                pyResults: { ast: {}, function: {} },
                customVerdict: null,
                images,
            });
            return;
        }

        const needsPython = checks.some(
            (c: Check) =>
                c.type === 'ast' ||
                c.type === 'function' ||
                (c.type === 'output' &&
                    (c.expectedStdout.includes('{stdin:') || c.expectedStdout.includes('{='))),
        );

        let pyResults: {
            ast: Record<number, AstResult>;
            function: Record<number, FunctionResult>;
            resolvedOutput?: Record<number, string>;
        } = { ast: {}, function: {} };

        if (needsPython) {
            try {
                const raw = await pyodide.runPythonAsync(buildValidatorScript(code, checks, stdin));
                pyResults = JSON.parse(String(raw)) as typeof pyResults;
            } catch {
                pyResults = { ast: {}, function: {} };
            }
        }

        const images = await collectImages();

        self.postMessage({
            type: 'result',
            success: true,
            stdout,
            stderr,
            pyResults,
            customVerdict: null,
            images,
        });
    }
};

export { };