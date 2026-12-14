export type RunRecord = {
    id: string;
    timestamp: number;
    code: string;
    stdout: string;
    stderr: string;
    error?: string;
    passed?: boolean;
    taskId?: string;
};

const HISTORY_KEY = 'python-learning:run-history';
const MAX_HISTORY = 10;

function getStorage(): Storage | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
}

export function loadHistory(): RunRecord[] {
    const storage = getStorage();
    if (!storage) return [];
    try {
        const raw = storage.getItem(HISTORY_KEY);
        if (!raw) return [];
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter((item): item is RunRecord => {
            if (!item || typeof item !== 'object') return false;
            const r = item as Record<string, unknown>;
            return (
                typeof r.id === 'string' &&
                typeof r.timestamp === 'number' &&
                typeof r.code === 'string' &&
                typeof r.stdout === 'string' &&
                typeof r.stderr === 'string'
            );
        }).slice(0, MAX_HISTORY);
    } catch {
        return [];
    }
}

export function saveHistory(records: RunRecord[]): void {
    const storage = getStorage();
    if (!storage) return;
    storage.setItem(HISTORY_KEY, JSON.stringify(records.slice(0, MAX_HISTORY)));
}

export function addRunToHistory(
    input: Omit<RunRecord, 'id' | 'timestamp'>,
): RunRecord[] {
    const record: RunRecord = {
        ...input,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: Date.now(),
    };
    const next = [record, ...loadHistory()].slice(0, MAX_HISTORY);
    saveHistory(next);
    return next;
}

export function clearHistory(): RunRecord[] {
    const storage = getStorage();
    if (storage) storage.removeItem(HISTORY_KEY);
    return [];
}