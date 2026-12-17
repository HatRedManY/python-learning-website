import { useEffect, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import './App.css';
import { tasks } from './data/tasks';
import { checkTask, type CheckResult, type PythonCheckResults } from './lib/checkTask';
import type { CustomVerdict, ImageResult } from './types';
import { LessonView } from './components/LessonView';
import { HistoryPanel } from './components/HistoryPanel';
import {
    loadAllTaskCode,
    loadCompletedTasks,
    loadTaskCode,
    markTaskCompleted,
    saveCompletedTasks,
    saveTaskCode,
} from './lib/progress';
import {
    addRunToHistory,
    clearHistory,
    loadHistory,
    type RunRecord,
} from './lib/history';
import { fetchRemoteProgress, pushRemoteProgress } from './lib/syncApi';

import { workshopLesson } from './data/lessons/workshop';
import { pillowLesson, pyplotLesson } from './data/lessons/media';

type WorkerMessage =
    | { type: 'ready' }
    | { type: 'error'; message: string }
    | {
        type: 'result';
        success: boolean;
        stdout: string;
        stderr: string;
        error?: string;
        pyResults: PythonCheckResults;
        customVerdict?: CustomVerdict | null;
        images?: ImageResult[];
    };

type Status = 'idle' | 'pass' | 'fail';
type Mode = 'tasks' | 'lessons';

function App() {
    const workerRef = useRef<Worker | null>(null);
    const timeoutRef = useRef<number | null>(null);

    const [mode, setMode] = useState<Mode>('tasks');
    const [taskIndex, setTaskIndex] = useState(0);
    const [lessonIndex, setLessonIndex] = useState(0);

    const [completedTasks, setCompletedTasks] = useState<string[]>(() =>
        loadCompletedTasks(),
    );
    const [history, setHistory] = useState(() => loadHistory());
    const [resultImages, setResultImages] = useState<ImageResult[]>([]);

    const [code, setCode] = useState(tasks[0].starterCode);
    const [stdin, setStdin] = useState(tasks[0].stdin ?? '');
    const [output, setOutput] = useState('');
    const [status, setStatus] = useState<Status>('idle');
    const [failures, setFailures] = useState<CheckResult[]>([]);
    const [isReady, setIsReady] = useState(false);
    const [isRunning, setIsRunning] = useState(false);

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

    const hydratedRef = useRef(false);

    const allLessons = [workshopLesson, pillowLesson, pyplotLesson];

    const clearTimer = () => {
        if (timeoutRef.current != null) {
            window.clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    };

    const createWorker = () => {
        const worker = new Worker(new URL('./python.worker.ts', import.meta.url), {
            type: 'module',
        });
        setIsReady(false);

        worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
            const message = event.data;

            if (message.type === 'ready') {
                setIsReady(true);
                return;
            }

            if (message.type === 'error') {
                clearTimer();
                setIsRunning(false);
                setOutput(`Ошибка Pyodide: ${message.message}`);
                return;
            }

            if (message.type === 'result') {
                clearTimer();
                setIsRunning(false);
                setOutput(message.stdout || '(нет вывода)');
                setResultImages(message.images ?? []);

                if (!message.success) {
                    setStatus('fail');
                    setFailures([
                        { type: 'output', passed: false, message: message.error },
                    ]);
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
            }
        };

        worker.onerror = (err) => {
            clearTimer();
            setIsRunning(false);
            setOutput(`Ошибка воркера: ${err.message}`);
        };

        workerRef.current = worker;
        return worker;
    };

    const restartWorker = (reason?: string) => {
        clearTimer();
        workerRef.current?.terminate();
        workerRef.current = null;
        setIsRunning(false);

        if (reason) {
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
        if (!workerRef.current || !isReady || isRunning) return;
        setIsRunning(true);
        setOutput('Выполнение...');
        setStatus('idle');
        setFailures([]);
        setResultImages([]);

        timeoutRef.current = window.setTimeout(() => {
            restartWorker('Превышено время выполнения (5 секунд)');
        }, 5000);

        workerRef.current.postMessage({
            type: 'run',
            code,
            checks: currentTask.checks ?? [],
            validator: currentTask.validator,
            stdin,
            packages: currentTask.packages ?? [],
        });
    };

    const stopExecution = () => {
        restartWorker('Выполнение остановлено пользователем');
    };

    const restoreFromHistory = (rec: RunRecord) => {
        const idx = rec.taskId
            ? tasks.findIndex((t) => t.id === rec.taskId)
            : -1;

        if (idx !== -1 && idx !== taskIndex) {
            saveTaskCode(rec.taskId!, rec.code);
            setTaskIndex(idx);
            return;
        }

        setCode(rec.code);
        saveTaskCode(currentTask.id, rec.code);
        setOutput(rec.stdout || rec.error || '(нет вывода)');
        setStatus(rec.passed ? 'pass' : 'fail');
        setFailures(
            rec.passed
                ? []
                : [{ type: 'output', passed: false, message: rec.error ?? 'Запуск из истории' }],
        );
    };

    const nextTask = () => setTaskIndex((i) => (i + 1) % tasks.length);
    const prevTask = () =>
        setTaskIndex((i) => (i - 1 + tasks.length) % tasks.length);

    const buttonLabel = !isReady
        ? 'Загрузка Python...'
        : isRunning
            ? 'Выполнение...'
            : 'Запустить';

    return (
        <div style={{ display: 'flex', height: '100vh' }}>
            <div
                style={{
                    width: '30%',
                    borderRight: '1px solid #ccc',
                    padding: '1rem',
                    boxSizing: 'border-box',
                    overflowY: 'auto',
                }}
            >
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                    <button
                        onClick={() => setMode('tasks')}
                        disabled={mode === 'tasks'}
                        style={{ fontWeight: mode === 'tasks' ? 'bold' : 'normal' }}
                    >
                        Задания
                    </button>
                    <button
                        onClick={() => setMode('lessons')}
                        disabled={mode === 'lessons'}
                        style={{ fontWeight: mode === 'lessons' ? 'bold' : 'normal' }}
                    >
                        Уроки
                    </button>
                </div>

                {mode === 'tasks' ? (
                    <>
                        <h2>
                            Задание {taskIndex + 1} из {tasks.length}
                        </h2>
                        <h3>{currentTask.title}</h3>
                        <p>{currentTask.description}</p>

                        {currentTask.sampleImage && (
                            <div style={{ marginTop: '0.75rem' }}>
                                <img
                                    src={currentTask.sampleImage}
                                    alt="Исходное изображение"
                                    style={{ maxWidth: '100%', border: '1px solid #ccc' }}
                                />
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                            <button onClick={prevTask} disabled={tasks.length < 2}>
                                Назад
                            </button>
                            <button onClick={nextTask} disabled={tasks.length < 2}>
                                Следующее
                            </button>
                        </div>

                        <ul style={{ listStyle: 'none', padding: 0, marginTop: '1rem' }}>
                            {tasks.map((task, i) => {
                                const done = completedTasks.includes(task.id);
                                return (
                                    <li key={task.id} style={{ marginBottom: '0.25rem' }}>
                                        <button
                                            onClick={() => setTaskIndex(i)}
                                            style={{
                                                width: '100%',
                                                textAlign: 'left',
                                                padding: '0.35rem 0.5rem',
                                                cursor: 'pointer',
                                                border: '1px solid #ccc',
                                                borderRadius: '4px',
                                                background: i === taskIndex ? '#e0e0e0' : 'transparent',
                                                fontWeight: i === taskIndex ? 'bold' : 'normal',
                                            }}
                                        >
                                            {done ? '✅' : '⬜'} {task.title}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </>
                ) : (
                    <>
                        <h2>Список уроков</h2>
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            {allLessons.map((lesson, i) => (
                                <li key={lesson.id} style={{ marginBottom: '0.5rem' }}>
                                    <button
                                        onClick={() => setLessonIndex(i)}
                                        style={{
                                            width: '100%',
                                            textAlign: 'left',
                                            fontWeight: i === lessonIndex ? 'bold' : 'normal',
                                            padding: '0.5rem',
                                            cursor: 'pointer',
                                            background: i === lessonIndex ? '#e0e0e0' : 'transparent',
                                            border: '1px solid #ccc',
                                            borderRadius: '4px',
                                        }}
                                    >
                                        {lesson.title}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </div>

            <div
                style={{
                    width: '70%',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                }}
            >
                {mode === 'tasks' ? (
                    <>
                        <div
                            style={{
                                flex: 1,
                                padding: '1rem',
                                borderBottom: '1px solid #ccc',
                                overflowY: 'auto',
                            }}
                        >
                            <h3>Редактор кода</h3>
                            {!isRunning ? (
                                <button onClick={runCode} disabled={!isReady}>
                                    {buttonLabel}
                                </button>
                            ) : (
                                <button onClick={stopExecution}>Остановить</button>
                            )}

                            <div
                                style={{
                                    marginTop: '0.5rem',
                                    border: '1px solid #ccc',
                                    borderRadius: '4px',
                                    overflow: 'hidden',
                                }}
                            >
                                <CodeMirror
                                    value={code}
                                    height="200px"
                                    extensions={[python()]}
                                    onChange={(value) => {
                                        setCode(value);
                                        saveTaskCode(currentTask.id, value);
                                    }}
                                />
                            </div>

                            <div style={{ marginTop: '0.75rem' }}>
                                <label
                                    style={{
                                        fontSize: '0.9em',
                                        color: '#666',
                                        display: 'block',
                                        marginBottom: '0.25rem',
                                    }}
                                >
                                    Входные данные (stdin, по одной строке на каждый input()):
                                </label>
                                <textarea
                                    value={stdin}
                                    onChange={(e) => setStdin(e.target.value)}
                                    rows={3}
                                    spellCheck={false}
                                    style={{
                                        width: '100%',
                                        fontFamily: 'monospace',
                                        fontSize: 14,
                                        padding: '0.5rem',
                                        boxSizing: 'border-box',
                                        border: '1px solid #ccc',
                                        borderRadius: '4px',
                                        resize: 'vertical',
                                    }}
                                    placeholder={'Например:\n2\n3'}
                                />
                            </div>
                        </div>

                        <div style={{ flex: 1, padding: '1rem', overflowY: 'auto' }}>
                            <h3>Вывод</h3>
                            <pre>{output || 'Здесь появится результат...'}</pre>
                            {status === 'pass' && (
                                <p style={{ color: 'green', fontWeight: 'bold' }}>✅ Верно</p>
                            )}
                            {status === 'fail' && (
                                <div style={{ color: 'crimson' }}>
                                    <p style={{ fontWeight: 'bold' }}>❌ Неверно</p>
                                    <ul>
                                        {failures.map((f, i) => (
                                            <li key={i}>{f.message}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {resultImages.length > 0 && (
                                <div style={{ marginTop: '1rem' }}>
                                    <h4>Изображения</h4>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                                        {resultImages.map((img, i) => (
                                            <figure key={i} style={{ margin: 0 }}>
                                                <img
                                                    src={`data:image/png;base64,${img.base64}`}
                                                    alt={img.label}
                                                    style={{ maxWidth: 240, border: '1px solid #ccc' }}
                                                />
                                                <figcaption style={{ fontSize: '0.8em', color: '#666' }}>
                                                    {img.label}
                                                </figcaption>
                                            </figure>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <HistoryPanel
                                records={history}
                                onClear={() => setHistory(clearHistory())}
                                onRestore={restoreFromHistory}
                            />
                        </div>
                    </>
                ) : (
                    <LessonView lesson={allLessons[lessonIndex]} />
                )}
            </div>
        </div>
    );
}

export default App;