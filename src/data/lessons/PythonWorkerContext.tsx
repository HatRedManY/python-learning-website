import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

type InteractiveResult = {
    kind?: 'stdout' | 'image' | 'plot';
    stdout?: string;
    stderr?: string;
    base64?: string;
    error?: string | null;
    timeout?: boolean;
};

type Ctx = {
    isReady: boolean;
    run: (code: string, kind: 'stdout' | 'image' | 'plot') => Promise<InteractiveResult>;
    stop: () => void;
};

const WorkerContext = createContext<Ctx | null>(null);

export function PythonWorkerProvider({ children }: { children: ReactNode }) {
    const workerRef = useRef<Worker | null>(null);
    const pendingRef = useRef<Map<number, (res: InteractiveResult) => void>>(new Map());
    const nextIdRef = useRef(0);
    const timeoutRef = useRef<number | null>(null);
    const [isReady, setIsReady] = useState(false);

    const createWorker = () => {
        const worker = new Worker(new URL('../../python.worker.ts', import.meta.url), { type: 'module' });
        setIsReady(false);
        worker.onmessage = (event) => {
            const data = event.data;
            if (data.type === 'ready') {
                setIsReady(true);
                return;
            }
            if (data.type === 'result' && data.requestId != null) {
                const resolve = pendingRef.current.get(data.requestId);
                if (resolve) {
                    resolve(data.result);
                    pendingRef.current.delete(data.requestId);
                }
            }
        };
        workerRef.current = worker;
        return worker;
    };

    const failAllPending = (error: string) => {
        for (const resolve of pendingRef.current.values()) {
            resolve({ error });
        }
        pendingRef.current.clear();
    };

    const restartWorker = (error?: string) => {
        if (timeoutRef.current != null) {
            window.clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
        failAllPending(error ?? 'Выполнение остановлено');
        workerRef.current?.terminate();
        workerRef.current = null;
        createWorker();
    };

    useEffect(() => {
        createWorker();
        return () => {
            if (timeoutRef.current != null) window.clearTimeout(timeoutRef.current);
            workerRef.current?.terminate();
            workerRef.current = null;
        };
    }, []);

    const run = (code: string, kind: 'stdout' | 'image' | 'plot'): Promise<InteractiveResult> => {
        return new Promise((resolve) => {
            if (!workerRef.current) {
                resolve({ error: 'Воркер не инициализирован' });
                return;
            }
            if (timeoutRef.current != null) {
                window.clearTimeout(timeoutRef.current);
            }
            const requestId = nextIdRef.current++;
            pendingRef.current.set(requestId, resolve);
            const limit = kind === 'stdout' ? 5000 : 15000;
            timeoutRef.current = window.setTimeout(() => {
                restartWorker('Превышено время выполнения');
            }, limit);
            workerRef.current.postMessage({ type: 'run-interactive', requestId, code, kind });
        });
    };

    useEffect(() => {
        const originalOnMessage = workerRef.current?.onmessage;
        if (!workerRef.current) return;
        const currentWorker = workerRef.current;
        const handler = (event: MessageEvent) => {
            if (event.data.type === 'ready' || event.data.type === 'result') {
                if (timeoutRef.current != null) {
                    window.clearTimeout(timeoutRef.current);
                    timeoutRef.current = null;
                }
            }
            originalOnMessage?.call(currentWorker, event);
        };
        currentWorker.onmessage = handler;
        return () => {
            currentWorker.onmessage = originalOnMessage ?? null;
        };
    }, [isReady]);

    const stop = () => {
        restartWorker('Выполнение остановлено пользователем');
    };

    return (
        <WorkerContext.Provider value={{ isReady, run, stop }}>
            {children}
        </WorkerContext.Provider>
    );
}

export function usePythonWorker() {
    const ctx = useContext(WorkerContext);
    if (!ctx) throw new Error('Нет провайдера');
    return ctx;
}