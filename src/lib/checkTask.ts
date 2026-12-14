import type {
    AstCheck,
    Check,
    ContainsCheck,
    CustomVerdict,
    FunctionCheck,
    JsonCheck,
    OutputCheck,
    RegexCheck,
} from '../types';

export type CheckResult = {
    type: 'output' | 'ast' | 'function' | 'validator' | 'regex' | 'json' | 'contains';
    passed: boolean;
    message?: string;
};

export type AstResult = { nodes: string[]; literals?: unknown[]; error?: string };
export type FunctionResult = { cases: { ok: boolean; value?: unknown; error?: string }[] };

export type PythonCheckResults = {
    ast: Record<number, AstResult>;
    function: Record<number, FunctionResult>;
    resolvedOutput?: Record<number, string>;
};

function escapeRegExp(s: string): string {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getStdinLines(stdin: string): string[] {
    const normalized = (stdin ?? '').replace(/\r\n/g, '\n');
    if (normalized.length === 0) return [];
    const lines = normalized.split('\n');
    if (normalized.endsWith('\n')) lines.pop();
    return lines;
}

function resolveStdinTokens(template: string, stdin: string): string {
    const lines = getStdinLines(stdin);
    return template.replace(/\{stdin:(\d+)\}/g, (_m, idx) => {
        const i = Number(idx);
        return i >= 0 && i < lines.length ? lines[i] : '';
    });
}

function runOutputCheck(
    stdout: string,
    c: OutputCheck,
    resolvedExpected?: string,
    stdin = '',
): CheckResult {
    const expectedTemplate = resolvedExpected ?? resolveStdinTokens(c.expectedStdout, stdin);
    const a = c.comparison === 'trim' ? stdout.trim() : stdout;
    const e = c.comparison === 'trim' ? expectedTemplate.trim() : expectedTemplate;

    if (e.includes('{*}')) {
        const parts = e.split('{*}');
        const pattern = '^' + parts.map(escapeRegExp).join('[\\s\\S]*?') + '$';
        const re = new RegExp(pattern);
        return re.test(a)
            ? { type: 'output', passed: true }
            : { type: 'output', passed: false, message: 'Вывод не соответствует шаблону' };
    }

    return a === e
        ? { type: 'output', passed: true }
        : { type: 'output', passed: false, message: 'Вывод не совпадает с ожидаемым' };
}

function runAstCheck(c: AstCheck, r: AstResult | undefined): CheckResult {
    if (!r) return { type: 'ast', passed: false, message: 'Анализ кода не выполнен' };
    if (r.error) return { type: 'ast', passed: false, message: `Синтаксическая ошибка: ${r.error}` };
    const missing = (c.requireNodes ?? []).filter((n) => !r.nodes.includes(n));
    const used = (c.forbidNodes ?? []).filter((n) => r.nodes.includes(n));
    const forbidden = (c.forbidLiterals ?? []).filter((lit) =>
        (r.literals ?? []).some((found) => JSON.stringify(found) === JSON.stringify(lit)),
    );
    if (missing.length) return { type: 'ast', passed: false, message: `Нужно использовать: ${missing.join(', ')}` };
    if (used.length) return { type: 'ast', passed: false, message: `Запрещено использовать: ${used.join(', ')}` };
    if (forbidden.length) {
        return {
            type: 'ast',
            passed: false,
            message: `Запрещены литералы: ${forbidden.map((l) => JSON.stringify(l)).join(', ')}`,
        };
    }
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

function runRegexCheck(stdout: string, c: RegexCheck): CheckResult {
    let re: RegExp;
    try {
        re = new RegExp(c.pattern, c.flags ?? '');
    } catch (e) {
        return {
            type: 'regex',
            passed: false,
            message: `Некорректный regex: ${e instanceof Error ? e.message : String(e)}`,
        };
    }
    return re.test(stdout)
        ? { type: 'regex', passed: true }
        : { type: 'regex', passed: false, message: `Вывод не соответствует шаблону ${c.pattern}` };
}

function normalizeJsonValue(v: unknown): unknown {
    if (v === null || typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map(normalizeJsonValue);
    const obj = v as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(obj).sort()) {
        out[key] = normalizeJsonValue(obj[key]);
    }
    return out;
}

function runJsonCheck(stdout: string, c: JsonCheck): CheckResult {
    let actual: unknown;
    try {
        actual = JSON.parse(stdout);
    } catch (e) {
        return {
            type: 'json',
            passed: false,
            message: `Вывод не является валидным JSON: ${e instanceof Error ? e.message : String(e)}`,
        };
    }
    const expected = JSON.stringify(normalizeJsonValue(c.expected));
    const got = JSON.stringify(normalizeJsonValue(actual));
    return expected === got
        ? { type: 'json', passed: true }
        : { type: 'json', passed: false, message: `Ожидалось ${expected}, получено ${got}` };
}

function runContainsCheck(stdout: string, c: ContainsCheck): CheckResult {
    const caseSensitive = c.caseSensitive !== false;
    const hay = caseSensitive ? stdout : stdout.toLowerCase();
    const needle = caseSensitive ? c.substring : c.substring.toLowerCase();
    return hay.includes(needle)
        ? { type: 'contains', passed: true }
        : { type: 'contains', passed: false, message: `Вывод не содержит ${JSON.stringify(c.substring)}` };
}

export function checkTask(
    checks: Check[],
    stdout: string,
    py: PythonCheckResults,
    customVerdict?: CustomVerdict | null,
    stdin = '',
): CheckResult[] {
    if (customVerdict) {
        return [{ type: 'validator', passed: customVerdict.passed, message: customVerdict.message }];
    }
    return checks.map((c, i) => {
        if (c.type === 'output') return runOutputCheck(stdout, c, py.resolvedOutput?.[i], stdin);
        if (c.type === 'ast') return runAstCheck(c, py.ast[i]);
        if (c.type === 'regex') return runRegexCheck(stdout, c);
        if (c.type === 'json') return runJsonCheck(stdout, c);
        if (c.type === 'contains') return runContainsCheck(stdout, c);
        return runFunctionCheck(c, py.function[i]);
    });
}