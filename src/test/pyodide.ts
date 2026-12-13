import { loadPyodide, type PyodideInterface } from 'pyodide';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const PYODIDE_DIR = resolve(process.cwd(), 'public/pyodide');

let pyodide: PyodideInterface | null = null;

export async function getPyodide(): Promise<PyodideInterface> {
    if (!pyodide) {
        if (!existsSync(PYODIDE_DIR)) {
            throw new Error(`Не найдена папка ${PYODIDE_DIR}. Скопируйте node_modules/pyodide/* в public/pyodide/`);
        }
        pyodide = await loadPyodide({ indexURL: PYODIDE_DIR });
    }
    return pyodide;
}

function toB64(s: string): string {
    return Buffer.from(s, 'utf-8').toString('base64');
}

export type ValidatorOutcome = {
    passed: boolean;
    message?: string;
    stdout: string;
};

export async function runValidator(
    validatorCode: string,
    studentCode: string,
): Promise<ValidatorOutcome> {
    const py = await getPyodide();
    const payload = JSON.stringify({ code: studentCode, validator: validatorCode });
    const script = `
import base64, io, json, sys
_p = json.loads(base64.b64decode("${toB64(payload)}").decode("utf-8"))
_ns = {"__name__": "__student__"}
_buf = io.StringIO()
_old = sys.stdout
sys.stdout = _buf
_exec_err = None
try:
    exec(compile(_p["code"], "<student>", "exec"), _ns)
except BaseException as _e:
    _exec_err = type(_e).__name__ + ": " + str(_e)
finally:
    sys.stdout = _old
_stdout = _buf.getvalue()

if _exec_err is not None:
    _result = {"verdict": {"passed": False, "message": _exec_err}, "stdout": _stdout}
else:
    _ns["STUDENT_CODE"] = _p["code"]
    _ns["STDOUT"] = _stdout
    _ns["VALIDATOR_RESULT"] = {"passed": False, "message": "no result"}
    try:
        exec(compile(_p["validator"], "<validator>", "exec"), _ns)
        _result = {"verdict": _ns["VALIDATOR_RESULT"], "stdout": _stdout}
    except BaseException as _e:
        _result = {"verdict": {"passed": False, "message": "Ошибка валидатора: " + type(_e).__name__ + ": " + str(_e)}, "stdout": _stdout}
json.dumps(_result)
`;
    const raw = await py.runPythonAsync(script);
    const parsed = JSON.parse(String(raw)) as {
        verdict: { passed: boolean; message?: string };
        stdout: string;
    };
    return { passed: parsed.verdict.passed, message: parsed.verdict.message, stdout: parsed.stdout };
}