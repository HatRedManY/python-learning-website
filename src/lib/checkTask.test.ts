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

describe('checkTask / output / trim', () => {
    const checks = [{ type: 'output' as const, expectedStdout: '5\n', comparison: 'trim' as const }];

    it('passes on exact match', () => {
        expect(checkTask(checks, '5\n', noPy)[0].passed).toBe(true);
    });

    it('passes without trailing newline', () => {
        expect(checkTask(checks, '5', noPy)[0].passed).toBe(true);
    });

    it('passes with leading and trailing spaces', () => {
        expect(checkTask(checks, '  5  ', noPy)[0].passed).toBe(true);
    });

    it('passes with multiple trailing newlines', () => {
        expect(checkTask(checks, '5\n\n\n', noPy)[0].passed).toBe(true);
    });

    it('fails on inner whitespace', () => {
        expect(checkTask(checks, '5 5\n', noPy)[0].passed).toBe(false);
    });

    it('fails on different content', () => {
        expect(checkTask(checks, 'six\n', noPy)[0].passed).toBe(false);
    });
});

describe('checkTask / output / edge cases', () => {
    it('exact: empty actual equals empty expected', () => {
        const checks = [{ type: 'output' as const, expectedStdout: '', comparison: 'exact' as const }];
        expect(checkTask(checks, '', noPy)[0].passed).toBe(true);
    });

    it('trim: empty actual equals empty expected', () => {
        const checks = [{ type: 'output' as const, expectedStdout: '', comparison: 'trim' as const }];
        expect(checkTask(checks, '', noPy)[0].passed).toBe(true);
    });

    it('trim: whitespace-only actual equals empty expected', () => {
        const checks = [{ type: 'output' as const, expectedStdout: '', comparison: 'trim' as const }];
        expect(checkTask(checks, '   \n\n', noPy)[0].passed).toBe(true);
    });

    it('exact: whitespace-only actual does not equal empty expected', () => {
        const checks = [{ type: 'output' as const, expectedStdout: '', comparison: 'exact' as const }];
        expect(checkTask(checks, '   \n\n', noPy)[0].passed).toBe(false);
    });

    it('handles cyrillic content', () => {
        const checks = [{ type: 'output' as const, expectedStdout: 'Привет\n', comparison: 'exact' as const }];
        expect(checkTask(checks, 'Привет\n', noPy)[0].passed).toBe(true);
    });

    it('handles multi-line output', () => {
        const checks = [{ type: 'output' as const, expectedStdout: 'a\nb\nc\n', comparison: 'exact' as const }];
        expect(checkTask(checks, 'a\nb\nc\n', noPy)[0].passed).toBe(true);
        expect(checkTask(checks, 'a\nb\n', noPy)[0].passed).toBe(false);
    });

    it('returns one result per check', () => {
        const checks = [
            { type: 'output' as const, expectedStdout: 'a\n', comparison: 'exact' as const },
            { type: 'output' as const, expectedStdout: 'b\n', comparison: 'exact' as const },
        ];
        expect(checkTask(checks, 'a\n', noPy)).toHaveLength(2);
    });
});

describe('checkTask / validator branch', () => {
    it('uses customVerdict when provided', () => {
        const result = checkTask([], '', noPy, { passed: true, message: '' });
        expect(result).toHaveLength(1);
        expect(result[0].type).toBe('validator');
        expect(result[0].passed).toBe(true);
    });

    it('passes customVerdict failure through', () => {
        const result = checkTask([], '', noPy, { passed: false, message: 'no' });
        expect(result[0].passed).toBe(false);
        expect(result[0].message).toBe('no');
    });

    it('ignores checks when customVerdict is present', () => {
        const checks = [{ type: 'output' as const, expectedStdout: 'x', comparison: 'exact' as const }];
        const result = checkTask(checks, 'x', noPy, { passed: false, message: 'custom' });
        expect(result).toHaveLength(1);
        expect(result[0].type).toBe('validator');
        expect(result[0].passed).toBe(false);
    });

    it('falls back to checks when customVerdict is null', () => {
        const checks = [{ type: 'output' as const, expectedStdout: 'x', comparison: 'exact' as const }];
        const result = checkTask(checks, 'x', noPy, null);
        expect(result[0].type).toBe('output');
        expect(result[0].passed).toBe(true);
    });
});