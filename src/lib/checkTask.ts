import type { AstCheck, Check, CustomVerdict, FunctionCheck, OutputCheck } from '../types';

export type CheckResult = {
    type: 'output' | 'ast' | 'function' | 'validator';
    passed: boolean;
    message?: string;
};

export type AstResult = { nodes: string[]; error?: string };
export type FunctionResult = { cases: { ok: boolean; value?: unknown; error?: string }[] };

export type PythonCheckResults = {
    ast: Record<number, AstResult>;
    function: Record<number, FunctionResult>;
};

function runOutputCheck(stdout: string, c: OutputCheck): CheckResult {
    const a = c.comparison === 'trim' ? stdout.trim() : stdout;
    const e = c.comparison === 'trim' ? c.expectedStdout.trim() : c.expectedStdout;
    return a === e
        ? { type: 'output', passed: true }
        : { type: 'output', passed: false, message: 'Вывод не совпадает с ожидаемым' };
}

function runAstCheck(c: AstCheck, r: AstResult | undefined): CheckResult {
    if (!r) return { type: 'ast', passed: false, message: 'Анализ кода не выполнен' };
    if (r.error) return { type: 'ast', passed: false, message: `Синтаксическая ошибка: ${r.error}` };
    const missing = (c.requireNodes ?? []).filter((n) => !r.nodes.includes(n));
    const used = (c.forbidNodes ?? []).filter((n) => r.nodes.includes(n));
    if (missing.length) return { type: 'ast', passed: false, message: `Нужно использовать: ${missing.join(', ')}` };
    if (used.length) return { type: 'ast', passed: false, message: `Запрещено использовать: ${used.join(', ')}` };
    return { type: 'ast', passed: true };
}

function runFunctionCheck(c: FunctionCheck, r: FunctionResult | undefined): CheckResult {
    if (!r) return { type: 'function', passed: false, message: 'Функция не проверена' };
    for (let i = 0; i < c.cases.length; i++) {
        const expected = c.cases[i].expected;
        const actual = r.cases[i];
        if (!actual) return { type: 'function', passed: false, message: 'Нет результата вызова' };
        if (!actual.ok) return { type: 'function', passed: false, message: actual.error };
        if (JSON.stringify(actual.value) !== JSON.stringify(expected)) {
            return {
                type: 'function',
                passed: false,
                message: `Ожидалось ${JSON.stringify(expected)}, получено ${JSON.stringify(actual.value)}`,
            };
        }
    }
    return { type: 'function', passed: true };
}

export function checkTask(
    checks: Check[],
    stdout: string,
    py: PythonCheckResults,
    customVerdict?: CustomVerdict | null,
): CheckResult[] {
    if (customVerdict) {
        return [{ type: 'validator', passed: customVerdict.passed, message: customVerdict.message }];
    }
    return checks.map((c, i) => {
        if (c.type === 'output') return runOutputCheck(stdout, c);
        if (c.type === 'ast') return runAstCheck(c, py.ast[i]);
        return runFunctionCheck(c, py.function[i]);
    });
}