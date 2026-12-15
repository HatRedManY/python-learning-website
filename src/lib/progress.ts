const COMPLETED_KEY = 'python-learning:completed-tasks';
const CODE_KEY = 'python-learning:task-code';

function getStorage(): Storage | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
}

export function loadCompletedTasks(): string[] {
    const storage = getStorage();
    if (!storage) return [];
    try {
        const raw = storage.getItem(COMPLETED_KEY);
        if (!raw) return [];
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter((item): item is string => typeof item === 'string');
    } catch {
        return [];
    }
}

export function saveCompletedTasks(ids: string[]): void {
    const storage = getStorage();
    if (!storage) return;
    storage.setItem(COMPLETED_KEY, JSON.stringify(Array.from(new Set(ids))));
}

export function markTaskCompleted(id: string): string[] {
    const current = loadCompletedTasks();
    if (!current.includes(id)) {
        current.push(id);
        saveCompletedTasks(current);
    }
    return current;
}

export function loadTaskCode(taskId: string): string | null {
    const storage = getStorage();
    if (!storage) return null;
    try {
        const raw = storage.getItem(CODE_KEY);
        if (!raw) return null;
        const parsed: unknown = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            const value = (parsed as Record<string, unknown>)[taskId];
            return typeof value === 'string' ? value : null;
        }
        return null;
    } catch {
        return null;
    }
}

export function saveTaskCode(taskId: string, code: string): void {
    const storage = getStorage();
    if (!storage) return;
    try {
        const raw = storage.getItem(CODE_KEY);
        let map: Record<string, string> = {};
        if (raw) {
            const parsed: unknown = JSON.parse(raw);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
                    if (typeof value === 'string') map[key] = value;
                }
            }
        }
        map[taskId] = code;
        storage.setItem(CODE_KEY, JSON.stringify(map));
    } catch {
        // игнорируем ошибки хранилища
    }
}

export function loadAllTaskCode(): Record<string, string> {
    const storage = getStorage();
    if (!storage) return {};
    try {
        const raw = storage.getItem(CODE_KEY);
        if (!raw) return {};
        const parsed: unknown = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            const out: Record<string, string> = {};
            for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
                if (typeof value === 'string') out[key] = value;
            }
            return out;
        }
        return {};
    } catch {
        return {};
    }
}