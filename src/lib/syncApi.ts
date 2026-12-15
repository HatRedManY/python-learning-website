const API_URL = '/api/progress';

export type RemoteProgress = {
    completedTasks?: string[];
    taskCode?: Record<string, string>;
};

export async function fetchRemoteProgress(): Promise<RemoteProgress | null> {
    try {
        const res = await fetch(API_URL, { method: 'GET' });
        if (!res.ok) return null;
        const data: unknown = await res.json();
        if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
        return data as RemoteProgress;
    } catch {
        return null;
    }
}

export async function pushRemoteProgress(progress: RemoteProgress): Promise<boolean> {
    try {
        const res = await fetch(API_URL, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(progress),
        });
        return res.ok;
    } catch {
        return false;
    }
}