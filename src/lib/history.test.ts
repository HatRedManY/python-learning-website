import { beforeEach, describe, expect, it, vi } from 'vitest';
import { addRunToHistory, clearHistory, loadHistory, saveHistory } from './history';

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

describe('history', () => {
    it('returns empty array when storage is empty', () => {
        expect(loadHistory()).toEqual([]);
    });

    it('stores newest run first', () => {
        addRunToHistory({ code: 'print(1)', stdout: '1\n', stderr: '', passed: true });
        addRunToHistory({ code: 'print(2)', stdout: '2\n', stderr: '', passed: true });
        const history = loadHistory();
        expect(history).toHaveLength(2);
        expect(history[0].code).toBe('print(2)');
        expect(history[1].code).toBe('print(1)');
    });

    it('keeps at most 10 runs', () => {
        for (let i = 0; i < 15; i++) {
            addRunToHistory({ code: `print(${i})`, stdout: `${i}\n`, stderr: '' });
        }
        expect(loadHistory()).toHaveLength(10);
    });

    it('clears history', () => {
        addRunToHistory({ code: 'print(1)', stdout: '1\n', stderr: '' });
        clearHistory();
        expect(loadHistory()).toEqual([]);
    });

    it('falls back to empty array on corrupted JSON', () => {
        localStorage.setItem('python-learning:run-history', '{broken');
        expect(loadHistory()).toEqual([]);
    });

    it('saves records directly', () => {
        const records = [
            { id: '1', timestamp: 1000, code: 'a', stdout: '', stderr: '', passed: true },
        ];
        saveHistory(records);
        expect(loadHistory()).toEqual(records);
    });
});