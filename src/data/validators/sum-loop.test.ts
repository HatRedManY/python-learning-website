import { beforeAll, describe, expect, it } from 'vitest';
import { getPyodide, runValidator } from '../../test/pyodide';
import sumLoopValidator from './sum-loop.py?raw';

beforeAll(async () => {
    await getPyodide();
}, 60000);

describe('sum-loop validator', () => {
    it('rejects hardcoded print(15) without loop', async () => {
        const r = await runValidator(sumLoopValidator, 'print(15)');
        expect(r.passed).toBe(false);
    });

    it('rejects for-loop with empty body and print(15)', async () => {
        const r = await runValidator(sumLoopValidator, 'for _ in []:\n    pass\nprint(15)');
        expect(r.passed).toBe(false);
    });

    it('rejects for-loop with hardcoded constant 15', async () => {
        const r = await runValidator(
            sumLoopValidator,
            'total = 15\nfor i in range(1):\n    total += 0\nprint(total)',
        );
        expect(r.passed).toBe(false);
    });

    it('accepts correct range sum', async () => {
        const r = await runValidator(
            sumLoopValidator,
            'total = 0\nfor i in range(1, 6):\n    total += i\nprint(total)',
        );
        expect(r.passed).toBe(true);
        expect(r.stdout.trim()).toBe('15');
    });

    it('accepts alternative loop summing to 15', async () => {
        const r = await runValidator(
            sumLoopValidator,
            'total = 0\nfor i in range(5):\n    total += 3\nprint(total)',
        );
        expect(r.passed).toBe(true);
    });
});