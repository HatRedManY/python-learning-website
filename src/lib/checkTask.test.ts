import { describe, expect, it } from 'vitest';
import { checkTask } from './checkTask';

const noPy = { ast: {}, function: {} };

describe('checkTask / output / exact', () => {
    const checks = [{ type: 'output' as const, expectedStdout: 'Hello\n', comparison: 'exact' as const }];

    it('passes on exact match', () => {
        expect(checkTask(checks, 'Hello\n', noPy)[0].passed).toBe(true);
    });

    it('fails on missing trailing newline', () => {
        expect(checkTask(checks, 'Hello', noPy)[0].passed).toBe(false);
    });

    it('fails on extra trailing newline', () => {
        expect(checkTask(checks, 'Hello\n\n', noPy)[0].passed).toBe(false);
    });

    it('fails on leading whitespace', () => {
        expect(checkTask(checks, ' Hello\n', noPy)[0].passed).toBe(false);
    });

    it('fails on different case', () => {
        expect(checkTask(checks, 'hello\n', noPy)[0].passed).toBe(false);
    });

    it('fails on different content', () => {
        expect(checkTask(checks, 'World\n', noPy)[0].passed).toBe(false);
    });

    it('returns message on failure', () => {
        expect(checkTask(checks, 'Hello', noPy)[0].message).toBeTruthy();
    });

    it('returns type output', () => {
        expect(checkTask(checks, 'Hello\n', noPy)[0].type).toBe('output');
    });
});