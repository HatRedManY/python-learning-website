import { useEffect, useRef, useState } from 'react';
import {
    loadAllTaskCode,
    loadCompletedTasks,
    saveCompletedTasks,
    saveTaskCode,
} from '../lib/progress';
import { fetchRemoteProgress, pushRemoteProgress } from '../lib/syncApi';

export function useProgressSync(code: string) {
    const [completedTasks, setCompletedTasks] = useState<string[]>(() =>
        loadCompletedTasks(),
    );
    const hydratedRef = useRef(false);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            const remote = await fetchRemoteProgress();
            if (cancelled) return;
            if (remote) {
                if (Array.isArray(remote.completedTasks) && remote.completedTasks.length > 0) {
                    const merged = Array.from(
                        new Set([...loadCompletedTasks(), ...remote.completedTasks]),
                    );
                    saveCompletedTasks(merged);
                    setCompletedTasks(merged);
                }
                if (remote.taskCode && typeof remote.taskCode === 'object') {
                    for (const [id, c] of Object.entries(remote.taskCode)) {
                        if (typeof c === 'string') saveTaskCode(id, c);
                    }
                }
            }
            hydratedRef.current = true;
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        if (!hydratedRef.current) return;
        const timer = window.setTimeout(() => {
            void pushRemoteProgress({
                completedTasks,
                taskCode: loadAllTaskCode(),
            });
        }, 1000);
        return () => window.clearTimeout(timer);
    }, [completedTasks, code]);

    return { completedTasks, setCompletedTasks };
}