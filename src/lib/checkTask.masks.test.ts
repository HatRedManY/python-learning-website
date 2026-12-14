import { describe, expect, it } from 'vitest';
import { checkTask, type PythonCheckResults } from './checkTask';

const noPy: PythonCheckResults = { ast: {}, function: {} };

describe('checkTask / output masks', () => {
    it('resolves {stdin:N} in fallback', () => {
        const checks = [{ type: 'output' as const, expectedStdout: 'Привет, {stdin:0}!\n', comparison: 'exact' as const }];
        expect(checkTask(checks, 'Привет, Аня!\n', noPy, null, 'Аня\n')[0].passed).toBe(true);
        expect(checkTask(checks, 'Привет, Боря!\n', noPy, null, 'Аня\n')[0].passed).toBe(false);
    });

    it('uses resolvedOutput from worker when provided', () => {
        const checks = [{ type: 'output' as const, expectedStdout: 'X{=1+1}\n', comparison: 'exact' as const }];
        const py: PythonCheckResults = { ast: {}, function: {}, resolvedOutput: { 0: 'X2\n' } };
        expect(checkTask(checks, 'X2\n', py, null, '')[0].passed).toBe(true);
    });

    it('matches {*} wildcard across lines', () => {
        const checks = [{ type: 'output' as const, expectedStdout: '{*}5\n', comparison: 'exact' as const }];
        expect(checkTask(checks, 'Введите a: Введите b: 5\n', noPy)[0].passed).toBe(true);
        expect(checkTask(checks, 'Введите a: 4\n', noPy)[0].passed).toBe(false);
    });

    it('combines {*} and {stdin:N}', () => {
        const checks = [{ type: 'output' as const, expectedStdout: '{*}Привет, {stdin:0}!\n', comparison: 'exact' as const }];
        expect(checkTask(checks, 'Введите имя: Привет, Аня!\n', noPy, null, 'Аня\n')[0].passed).toBe(true);
    });

    it('does not treat literal braces as mask', () => {
        const checks = [{ type: 'output' as const, expectedStdout: '{"a":1}\n', comparison: 'exact' as const }];
        expect(checkTask(checks, '{"a":1}\n', noPy)[0].passed).toBe(true);
    });
});