import { useRef } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { ImageResult } from '../types';
import { addRunToHistory, type RunRecord } from '../lib/history';
import { usePythonWorker } from './usePythonWorker';

type Params = {
    code: string;
    stdin: string;
    packages: string[];
    setOutput: (value: string) => void;
    setResultImages: (images: ImageResult[]) => void;
    setHistory: Dispatch<SetStateAction<RunRecord[]>>;
};

export function usePlaygroundRunner({
    code,
    stdin,
    packages,
    setOutput,
    setResultImages,
    setHistory,
}: Params) {
    const codeRef = useRef(code);
    codeRef.current = code;

    const stdinRef = useRef(stdin);
    stdinRef.current = stdin;

    const { isReady, isRunning, run, stop } = usePythonWorker({
        onInitError: (message) => setOutput(`Ошибка Pyodide: ${message}`),
        onWorkerError: (message) => setOutput(`Ошибка воркера: ${message}`),
        onInterrupted: (reason) => {
            setOutput('');
            setHistory(
                addRunToHistory({
                    code: codeRef.current,
                    stdout: '',
                    stderr: '',
                    error: reason,
                    passed: false,
                    taskId: 'playground',
                }),
            );
        },
        onResult: (message) => {
            setOutput(message.stdout || '(нет вывода)');
            setResultImages(message.images ?? []);
            setHistory(
                addRunToHistory({
                    code: codeRef.current,
                    stdout: message.stdout ?? '',
                    stderr: message.stderr ?? '',
                    error: message.error,
                    passed: message.success,
                    taskId: 'playground',
                }),
            );
        },
    });

    const runCode = () => {
        if (!isReady || isRunning) return;

        setOutput('Выполнение...');
        setResultImages([]);

        const timeoutMs = packages.includes('matplotlib') ? 20000 : 5000;

        run({
            payload: {
                code,
                checks: [],
                validator: undefined,
                stdin,
                packages,
                sampleFiles: {},
            },
            timeoutMs,
            timeoutMessage: `Превышено время выполнения (${timeoutMs / 1000} секунд)`,
        });
    };

    const stopExecution = () => {
        stop('Выполнение остановлено пользователем');
    };

    return { isReady, isRunning, runCode, stopExecution };
}