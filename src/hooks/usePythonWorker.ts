import { useEffect, useRef, useState } from 'react';
import type { WorkerMessage, WorkerResultMessage } from '../lib/workerTypes';

type RunPayload = {
    code: string;
    checks?: unknown;
    validator?: unknown;
    stdin: string;
    packages: string[];
    sampleFiles: Record<string, string>;
};

type RunOptions = {
    payload: RunPayload;
    timeoutMs: number;
    timeoutMessage: string;
};

type Handlers = {
    onReady?: () => void;
    onInitError: (message: string) => void;
    onResult: (message: WorkerResultMessage) => void;
    onWorkerError: (message: string) => void;
    onInterrupted: (reason: string) => void;
};

export function usePythonWorker(handlers: Handlers) {
    const workerRef = useRef<Worker | null>(null);
    const timeoutRef = useRef<number | null>(null);
    const handlersRef = useRef(handlers);
    handlersRef.current = handlers;

    const [isReady, setIsReady] = useState(false);
    const [isRunning, setIsRunning] = useState(false);

    const clearTimer = () => {
        if (timeoutRef.current != null) {
            window.clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    };

    const createWorker = () => {
        const worker = new Worker(new URL('../python.worker.ts', import.meta.url), {
            type: 'module',
        });
        setIsReady(false);

        worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
            const message = event.data;

            if (message.type === 'ready') {
                setIsReady(true);
                handlersRef.current.onReady?.();
                return;
            }

            if (message.type === 'error') {
                clearTimer();
                setIsRunning(false);
                handlersRef.current.onInitError(message.message);
                return;
            }

            if (message.type === 'result') {
                clearTimer();
                setIsRunning(false);
                handlersRef.current.onResult(message);
            }
        };

        worker.onerror = (err) => {
            clearTimer();
            setIsRunning(false);
            handlersRef.current.onWorkerError(err.message);
        };

        workerRef.current = worker;
    };

    const restartWorker = (reason?: string) => {
        clearTimer();
        workerRef.current?.terminate();
        workerRef.current = null;
        setIsRunning(false);

        if (reason) {
            handlersRef.current.onInterrupted(reason);
        }

        createWorker();
    };

    useEffect(() => {
        createWorker();
        return () => {
            clearTimer();
            workerRef.current?.terminate();
            workerRef.current = null;
        };
    }, []);

    const run = (options: RunOptions) => {
        if (!workerRef.current || !isReady || isRunning) return false;

        setIsRunning(true);
        clearTimer();
        timeoutRef.current = window.setTimeout(() => {
            restartWorker(options.timeoutMessage);
        }, options.timeoutMs);

        workerRef.current.postMessage({
            type: 'run',
            ...options.payload,
        });
        return true;
    };

    const stop = (reason = 'Выполнение остановлено пользователем') => {
        restartWorker(reason);
    };

    return { isReady, isRunning, run, stop, restartWorker };
}