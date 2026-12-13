import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

type Ctx = { isReady: boolean; run: (code: string, kind: 'stdout' | 'image' | 'plot') => Promise<any> };
const WorkerContext = createContext<Ctx | null>(null);

export function PythonWorkerProvider({ children }: { children: ReactNode }) {
    const workerRef = useRef<Worker | null>(null);
    const pending = useRef<Map<number, (val: any) => void>>(new Map());
    const nextId = useRef(0);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        const worker = new Worker(new URL('../python.worker.ts', import.meta.url), { type: 'module' });
        worker.onmessage = (e) => {
            if (e.data.type === 'ready') { setIsReady(true); return; }
            if (e.data.type === 'result' && e.data.requestId != null) {
                pending.current.get(e.data.requestId)?.(e.data.result);
                pending.current.delete(e.data.requestId);
            }
        };
        workerRef.current = worker;
        return () => { worker.terminate(); };
    }, []);

    const run = (code: string, kind: 'stdout' | 'image' | 'plot') => new Promise((res) => {
        if (!workerRef.current) return res({ error: 'Нет воркера' });
        const id = nextId.current++;
        pending.current.set(id, res);
        workerRef.current.postMessage({ type: 'run-interactive', requestId: id, code, kind });
    });

    return <WorkerContext.Provider value={{ isReady, run }}>{children}</WorkerContext.Provider>;
}

export function usePythonWorker() {
    const ctx = useContext(WorkerContext);
    if (!ctx) throw new Error('Нет провайдера');
    return ctx;
}