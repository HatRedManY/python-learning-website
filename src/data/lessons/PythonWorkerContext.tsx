import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { executeWithTimeout } from '../../lib/executeWithTimeout';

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
    const [isReady, setIsReady] = useState(false);

    const createWorker = () => {
        const worker = new Worker(
            new URL('../../python.worker.ts', import.meta.url),
            { type: 'module' },
        );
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

    const failAllPending = (error: string, timeout = false) => {
        for (const resolve of pendingRef.current.values()) {
            resolve({ error, timeout });
        }
        pendingRef.current.clear();
    };

    const restartWorker = (error?: string, timeout = false) => {
        failAllPending(error ?? 'Выполнение остановлено', timeout);
        workerRef.current?.terminate();
        workerRef.current = null;
        createWorker();
    };

    useEffect(() => {
        createWorker();
        return () => {
            workerRef.current?.terminate();
            workerRef.current = null;
        };
    }, []);

    const run = (code: string, kind: 'stdout' | 'image' | 'plot'): Promise<InteractiveResult> => {
        if (!workerRef.current) {
            return Promise.resolve({ error: 'Воркер не инициализирован' });
        }

        const requestId = nextIdRef.current++;
        const requestPromise = new Promise<InteractiveResult>((resolve) => {
            pendingRef.current.set(requestId, resolve);
        });

        workerRef.current.postMessage({ type: 'run-interactive', requestId, code, kind });

        const limit = kind === 'stdout' ? 5000 : 15000;

        return executeWithTimeout(requestPromise, limit, () => {
            restartWorker('Превышено время выполнения', true);
        }).then((res) => {
            if (res.timedOut) {
                return { error: 'Превышено время выполнения', timeout: true };
            }
            return res.value;
        });
    };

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