import { useEffect, useRef } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { Task, ImageResult } from '../types';
import { checkTask, type CheckResult } from '../lib/checkTask';
import { addRunToHistory, type RunRecord } from '../lib/history';
import { markTaskCompleted } from '../lib/progress';
import type { WorkerResultMessage } from '../lib/workerTypes';
import { usePythonWorker } from './usePythonWorker';
import type { Status } from './useCurrentTask';

type Params = {
    currentTask: Task;
    code: string;
    stdin: string;
    setOutput: Dispatch<SetStateAction<string>>;
    setStatus: Dispatch<SetStateAction<Status>>;
    setFailures: Dispatch<SetStateAction<CheckResult[]>>;
    setResultImages: Dispatch<SetStateAction<ImageResult[]>>;
    setHistory: Dispatch<SetStateAction<RunRecord[]>>;
    setCompletedTasks: Dispatch<SetStateAction<string[]>>;
};

export function useTaskRunner({
    currentTask,
    code,
    stdin,
    setOutput,
    setStatus,
    setFailures,
    setResultImages,
    setHistory,
    setCompletedTasks,
}: Params) {
    const currentTaskRef = useRef(currentTask);
    useEffect(() => {
        currentTaskRef.current = currentTask;
    }, [currentTask]);

    const codeRef = useRef(code);
    useEffect(() => {
        codeRef.current = code;
    }, [code]);

    const stdinRef = useRef(stdin);
    useEffect(() => {
        stdinRef.current = stdin;
    }, [stdin]);

    const handleWorkerResult = (message: WorkerResultMessage) => {
        setOutput(message.stdout || '(нет вывода)');
        setResultImages(message.images ?? []);

        if (!message.success) {
            setStatus('fail');
            setFailures([{ type: 'output', passed: false, message: message.error }]);
            setHistory(
                addRunToHistory({
                    code: codeRef.current,
                    stdout: message.stdout ?? '',
                    stderr: message.stderr ?? '',
                    error: message.error,
                    passed: false,
                    taskId: currentTaskRef.current.id,
                }),
            );
            return;
        }

        const task = currentTaskRef.current;
        const results = checkTask(
            task.checks ?? [],
            message.stdout,
            message.pyResults,
            message.customVerdict,
            stdinRef.current,
        );
        const allPassed = results.every((r) => r.passed);
        setStatus(allPassed ? 'pass' : 'fail');
        setFailures(results.filter((r) => !r.passed));

        if (allPassed) {
            setCompletedTasks(markTaskCompleted(task.id));
        }

        setHistory(
            addRunToHistory({
                code: codeRef.current,
                stdout: message.stdout ?? '',
                stderr: message.stderr ?? '',
                passed: allPassed,
                taskId: task.id,
            }),
        );
    };

    const handleInterrupted = (reason: string) => {
        setStatus('fail');
        setOutput('');
        setFailures([{ type: 'output', passed: false, message: reason }]);
        setHistory(
            addRunToHistory({
                code: codeRef.current,
                stdout: '',
                stderr: '',
                error: reason,
                passed: false,
                taskId: currentTaskRef.current.id,
            }),
        );
    };

    const { isReady, isRunning, run, stop } = usePythonWorker({
        onInitError: (message) => setOutput(`Ошибка Pyodide: ${message}`),
        onResult: handleWorkerResult,
        onWorkerError: (message) => setOutput(`Ошибка воркера: ${message}`),
        onInterrupted: handleInterrupted,
    });

    const runCode = () => {
        if (!isReady || isRunning) return;

        setOutput('Выполнение...');
        setStatus('idle');
        setFailures([]);
        setResultImages([]);

        const timeoutMs = currentTask.packages?.includes('matplotlib') ? 20000 : 5000;

        run({
            payload: {
                code,
                checks: currentTask.checks ?? [],
                validator: currentTask.validator,
                stdin,
                packages: currentTask.packages ?? [],
                sampleFiles: currentTask.sampleFiles ?? {},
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