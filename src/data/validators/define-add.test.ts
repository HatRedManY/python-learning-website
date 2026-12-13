import { beforeAll, describe, expect, it } from 'vitest';
import { getPyodide, runValidator } from '../../test/pyodide';
import defineAddValidator from './define-add.py?raw';

beforeAll(async () => {
    await getPyodide();
}, 60000);

describe('define-add validator', () => {
    it('rejects when function is not defined', async () => {
        const r = await runValidator(defineAddValidator, 'pass');
        expect(r.passed).toBe(false);
        expect(r.message).toMatch(/не определена/);
    });

    it('rejects when function returns constant', async () => {
        const r = await runValidator(defineAddValidator, 'def add(a, b):\n    return 3');
        expect(r.passed).toBe(false);
        expect(r.message).toMatch(/ожидалось/);
    });

    it('rejects when function subtracts', async () => {
        const r = await runValidator(defineAddValidator, 'def add(a, b):\n    return a - b');
        expect(r.passed).toBe(false);
        expect(r.message).toMatch(/ожидалось/);
    });

    it('accepts a + b', async () => {
        const r = await runValidator(defineAddValidator, 'def add(a, b):\n    return a + b');
        expect(r.passed).toBe(true);
    });

    it('accepts b + a', async () => {
        const r = await runValidator(defineAddValidator, 'def add(a, b):\n    return b + a');
        expect(r.passed).toBe(true);
    });
});