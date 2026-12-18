import { useEffect, useRef, useState } from 'react';
import './App.css';
import { tasks } from './data/tasks';
import { checkTask, type CheckResult } from './lib/checkTask';
import type { ImageResult } from './types';
import { LessonView } from './components/LessonView';
import { HomeView } from './components/HomeView';
import { AppHeader, type Mode } from './components/AppHeader';
import { Sidebar } from './components/Sidebar';
import { TaskEditorPanel } from './components/TaskEditorPanel';
import { OutputPanel } from './components/OutputPanel';
import { loadTaskCode, markTaskCompleted, saveTaskCode } from './lib/progress';
import {
    addRunToHistory,
    clearHistory,
    loadHistory,
    type RunRecord,
} from './lib/history';
import { allLessons } from './data/lessons';
import { usePythonWorker } from './hooks/usePythonWorker';
import { useProgressSync } from './hooks/useProgressSync';
import { restoreFromHistory } from './lib/restoreHistory';
import type { WorkerResultMessage } from './lib/workerTypes';

type Status = 'idle' | 'pass' | 'fail';

function App() {
    const [mode, setMode] = useState<Mode>('home');
    const [taskIndex, setTaskIndex] = useState(0);
    const [lessonIndex, setLessonIndex] = useState(0);

    const [history, setHistory] = useState(() => loadHistory());
    const [resultImages, setResultImages] = useState<ImageResult[]>([]);

    const [code, setCode] = useState(tasks[0].starterCode);
    const [stdin, setStdin] = useState(tasks[0].stdin ?? '');
    const [output, setOutput] = useState('');
    const [status, setStatus] = useState<Status>('idle');
    const [failures, setFailures] = useState<CheckResult[]>([]);

    const currentTask = tasks[taskIndex];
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

    const { completedTasks, setCompletedTasks } = useProgressSync(code);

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

    useEffect(() => {
        const task = tasks[taskIndex];
        const saved = loadTaskCode(task.id);
        setCode(saved ?? task.starterCode);
        setStdin(task.stdin ?? '');
        setOutput('');
        setStatus('idle');
        setFailures([]);
        setResultImages([]);
    }, [taskIndex]);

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

    const handleRestoreFromHistory = (record: RunRecord) => {
        restoreFromHistory({
            record,
            tasks,
            currentTaskId: currentTask.id,
            currentTaskIndex: taskIndex,
            saveTaskCode,
            onSwitchTask: (idx) => {
                setTaskIndex(idx);
                setMode('tasks');
            },
            onSelectSameTask: () => setMode('tasks'),
            onApplyOutput: (stdout, passed, error) => {
                setCode(record.code);
                setOutput(stdout);
                setStatus(passed ? 'pass' : 'fail');
                setFailures(
                    passed
                        ? []
                        : [{ type: 'output', passed: false, message: error ?? 'Запуск из истории' }],
                );
            },
        });
    };

    const nextTask = () => setTaskIndex((i) => (i + 1) % tasks.length);
    const prevTask = () =>
        setTaskIndex((i) => (i - 1 + tasks.length) % tasks.length);

    return (
        <div className="app-shell">
            <AppHeader mode={mode} onModeChange={setMode} />

            <div className="app-layout">
                {mode !== 'home' && (
                    <Sidebar
                        mode={mode}
                        tasks={tasks}
                        currentTask={currentTask}
                        taskIndex={taskIndex}
                        completedTasks={completedTasks}
                        onSelectTask={setTaskIndex}
                        onPrevTask={prevTask}
                        onNextTask={nextTask}
                        allLessons={allLessons}
                        lessonIndex={lessonIndex}
                        onSelectLesson={setLessonIndex}
                    />
                )}

                <main className="main">
                    {mode === 'home' && (
                        <HomeView
                            totalTasks={tasks.length}
                            completedTasks={completedTasks.length}
                            totalLessons={allLessons.length}
                            onStartTasks={() => setMode('tasks')}
                            onOpenLessons={() => setMode('lessons')}
                        />
                    )}

                    {mode === 'tasks' && (
                        <>
                            <TaskEditorPanel
                                code={code}
                                onCodeChange={(value) => {
                                    setCode(value);
                                    saveTaskCode(currentTask.id, value);
                                }}
                                stdin={stdin}
                                onStdinChange={setStdin}
                                isReady={isReady}
                                isRunning={isRunning}
                                onRun={runCode}
                                onStop={stopExecution}
                            />
                            <OutputPanel
                                output={output}
                                status={status}
                                failures={failures}
                                resultImages={resultImages}
                                history={history}
                                onClearHistory={() => setHistory(clearHistory())}
                                onRestoreHistory={handleRestoreFromHistory}
                            />
                        </>
                    )}

                    {mode === 'lessons' && (
                        <LessonView lesson={allLessons[lessonIndex]} />
                    )}
                </main>
            </div>
        </div>
    );
}

export default App;