import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

type InteractiveResult = {
    kind?: 'stdout' | 'image' | 'plot';
    stdout?: string;
    stderr?: string;
    base64?: string;
    error?: string | null;
};

type Ctx = {
    isReady: boolean;
    run: (code: string, kind: 'stdout' | 'image' | 'plot') => Promise<InteractiveResult>;
};

const WorkerContext = createContext<Ctx | null>(null);

export function PythonWorkerProvider({ children }: { children: ReactNode }) {
    const workerRef = useRef<Worker | null>(null);
    const pendingRef = useRef<Map<number, (res: InteractiveResult) => void>>(new Map());
    const nextIdRef = useRef(0);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        const worker = new Worker(new URL('../../python.worker.ts', import.meta.url), { type: 'module' });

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

        return () => {
            worker.terminate();
            workerRef.current = null;
        };
    }, []);

    const run = (code: string, kind: 'stdout' | 'image' | 'plot'): Promise<InteractiveResult> => {
        return new Promise((resolve) => {
            if (!workerRef.current) return resolve({ error: 'Воркер не инициализирован' });
            const requestId = nextIdRef.current++;
            pendingRef.current.set(requestId, resolve);
            workerRef.current.postMessage({ type: 'run-interactive', requestId, code, kind });
        });
    };

    return <WorkerContext.Provider value={{ isReady, run }}>{children}</WorkerContext.Provider>;
}

export function usePythonWorker() {
    const ctx = useContext(WorkerContext);
    if (!ctx) throw new Error('Нет провайдера');
    return ctx;
}