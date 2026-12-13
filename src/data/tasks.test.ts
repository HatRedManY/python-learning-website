import { describe, expect, it } from 'vitest';
import { tasks } from './tasks';

describe('tasks data', () => {
    it('has at least one task', () => {
        expect(tasks.length).toBeGreaterThan(0);
    });

    it('has unique ids', () => {
        const ids = tasks.map((t) => t.id);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it('every task has non-empty required fields', () => {
        for (const t of tasks) {
            expect(t.id, `task id`).toBeTruthy();
            expect(t.title, `task ${t.id} title`).toBeTruthy();
            expect(t.description, `task ${t.id} description`).toBeTruthy();
            expect(t.starterCode, `task ${t.id} starterCode`).toBeTruthy();
        }
    });

    it('every task has either checks or validator', () => {
        for (const t of tasks) {
            const hasChecks = (t.checks?.length ?? 0) > 0;
            const hasValidator = !!t.validator;
            expect(hasChecks || hasValidator, `task ${t.id} has neither checks nor validator`).toBe(true);
        }
    });

    it('every output check has valid comparison mode', () => {
        for (const t of tasks) {
            for (const c of t.checks ?? []) {
                if (c.type === 'output') {
                    expect(['exact', 'trim']).toContain(c.comparison);
                }
            }
        }
    });

    it('every ast check has at least one require or forbid list', () => {
        for (const t of tasks) {
            for (const c of t.checks ?? []) {
                if (c.type === 'ast') {
                    const has = (c.requireNodes?.length ?? 0) + (c.forbidNodes?.length ?? 0) > 0;
                    expect(has, `task ${t.id} has empty ast check`).toBe(true);
                }
            }
        }
    });

    it('every function check has at least one test case', () => {
        for (const t of tasks) {
            for (const c of t.checks ?? []) {
                if (c.type === 'function') {
                    expect(c.cases.length).toBeGreaterThan(0);
                }
            }
        }
    });
});