import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
    loadCompletedTasks,
    loadTaskCode,
    markTaskCompleted,
    saveCompletedTasks,
    saveTaskCode,
} from './progress';

function createStorageMock(): Storage {
    const store = new Map<string, string>();
    return {
        get length() {
            return store.size;
        },
        clear() {
            store.clear();
        },
        getItem(key: string) {
            return store.get(key) ?? null;
        },
        key(index: number) {
            return Array.from(store.keys())[index] ?? null;
        },
        removeItem(key: string) {
            store.delete(key);
        },
        setItem(key: string, value: string) {
            store.set(key, value);
        },
    };
}

beforeEach(() => {
    vi.stubGlobal('localStorage', createStorageMock());
});

describe('progress / completed tasks', () => {
    it('returns empty array when storage is empty', () => {
        expect(loadCompletedTasks()).toEqual([]);
    });

    it('saves and loads completed tasks', () => {
        saveCompletedTasks(['hello-world', 'sum-loop']);
        expect(loadCompletedTasks()).toEqual(['hello-world', 'sum-loop']);
    });

    it('deduplicates completed tasks on save', () => {
        saveCompletedTasks(['a', 'a', 'b']);
        expect(loadCompletedTasks()).toEqual(['a', 'b']);
    });

    it('markTaskCompleted adds task id once', () => {
        expect(markTaskCompleted('sum-loop')).toEqual(['sum-loop']);
        expect(markTaskCompleted('sum-loop')).toEqual(['sum-loop']);
    });

    it('falls back to empty array on corrupted JSON', () => {
        localStorage.setItem('python-learning:completed-tasks', '{broken');
        expect(loadCompletedTasks()).toEqual([]);
    });

    it('ignores non-string items in stored array', () => {
        localStorage.setItem('python-learning:completed-tasks', '["a", 1, null, "b"]');
        expect(loadCompletedTasks()).toEqual(['a', 'b']);
    });
});

describe('progress / task code', () => {
    it('returns null when code is not saved', () => {
        expect(loadTaskCode('hello-world')).toBeNull();
    });

    it('saves and loads code per task id', () => {
        saveTaskCode('hello-world', 'print("hi")');
        saveTaskCode('sum-loop', 'total = 0');
        expect(loadTaskCode('hello-world')).toBe('print("hi")');
        expect(loadTaskCode('sum-loop')).toBe('total = 0');
        expect(loadTaskCode('define-add')).toBeNull();
    });

    it('overwrites code for the same task id', () => {
        saveTaskCode('hello-world', 'print(1)');
        saveTaskCode('hello-world', 'print(2)');
        expect(loadTaskCode('hello-world')).toBe('print(2)');
    });

    it('falls back to null on corrupted JSON', () => {
        localStorage.setItem('python-learning:task-code', 'not-json');
        expect(loadTaskCode('hello-world')).toBeNull();
    });
});