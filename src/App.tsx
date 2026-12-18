import { useEffect, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { Check, X, Square, Play, Ban } from 'lucide-react';
import './App.css';
import { tasks } from './data/tasks';
import { checkTask, type CheckResult, type PythonCheckResults } from './lib/checkTask';
import type { CustomVerdict, ImageResult } from './types';
import { LessonView } from './components/LessonView';
import { HistoryPanel } from './components/HistoryPanel';
import { HomeView } from './components/HomeView';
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

// import { workshopLesson } from './data/lessons/workshop';
import { stringsPracticeLesson } from './data/lessons/strings-practice';
import { filesLesson } from './data/lessons/files';
import { classesLesson } from './data/lessons/classes';
import { pillowLesson } from './data/lessons/pillow';
import { numpyLesson } from './data/lessons/numpy';
import { pyplotLesson } from './data/lessons/pyplot';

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
type Mode = 'home' | 'tasks' | 'lessons';

const iconProps = {
    size: 18,
    strokeWidth: 3.5,
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
};

function App() {
    const workerRef = useRef<Worker | null>(null);
    const timeoutRef = useRef<number | null>(null);

    const [mode, setMode] = useState<Mode>('home');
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

    const allLessons = [
        stringsPracticeLesson,
        filesLesson,
        classesLesson,
        pillowLesson,
        numpyLesson,
        pyplotLesson,
    ];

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

        const timeoutMs = currentTask.packages?.includes('matplotlib') ? 20000 : 5000;
        timeoutRef.current = window.setTimeout(() => {
            restartWorker(`Превышено время выполнения (${timeoutMs / 1000} секунд)`);
        }, timeoutMs);

        workerRef.current.postMessage({
            type: 'run',
            code,
            checks: currentTask.checks ?? [],
            validator: currentTask.validator,
            stdin,
            packages: currentTask.packages ?? [],
            sampleFiles: currentTask.sampleFiles ?? {},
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
            setMode('tasks');
            return;
        }

        setMode('tasks');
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

    const buttonLabel = !isReady ? 'Загрузка Python...' : 'Запустить';

    return (
        <div className="app-shell">
            <header className="app-header">
                <button
                    type="button"
                    className="app-brand"
                    onClick={() => setMode('home')}
                >
                    <span className="app-brand-mark">Py</span>
                    Python Lab
                </button>

                <div className="tabs">
                    <button
                        className={`btn btn-sm ${mode === 'home' ? 'btn-primary' : ''}`}
                        onClick={() => setMode('home')}
                    >
                        Главная
                    </button>
                    <button
                        className={`btn btn-sm ${mode === 'tasks' ? 'btn-primary' : ''}`}
                        onClick={() => setMode('tasks')}
                    >
                        Задания
                    </button>
                    <button
                        className={`btn btn-sm ${mode === 'lessons' ? 'btn-primary' : ''}`}
                        onClick={() => setMode('lessons')}
                    >
                        Уроки
                    </button>
                </div>
            </header>

            <div className="app-layout">
                {mode !== 'home' && (
                    <aside className="sidebar">
                        <div className="panel-header">
                            <span className="panel-title">
                                {mode === 'tasks' ? 'Задания' : 'Уроки'}
                            </span>
                        </div>
                        <div className="sidebar-inner">
                            {mode === 'tasks' ? (
                                <>
                                    <div className="task-counter">
                                        Задание {taskIndex + 1} из {tasks.length}
                                    </div>
                                    <h2 className="task-title">{currentTask.title}</h2>
                                    <p className="task-description">{currentTask.description}</p>

                                    {currentTask.sampleImage && (
                                        <div style={{ marginBottom: 'var(--space-3)' }}>
                                            <img
                                                src={currentTask.sampleImage}
                                                alt="Исходное изображение"
                                                className="lesson-image"
                                            />
                                        </div>
                                    )}

                                    <div className="nav-row">
                                        <button className="btn btn-sm" onClick={prevTask} disabled={tasks.length < 2}>
                                            Назад
                                        </button>
                                        <button className="btn btn-sm" onClick={nextTask} disabled={tasks.length < 2}>
                                            Следующее
                                        </button>
                                    </div>

                                    <ul className="task-list">
                                        {tasks.map((task, i) => {
                                            const done = completedTasks.includes(task.id);
                                            return (
                                                <li key={task.id}>
                                                    <button
                                                        className={`task-item ${i === taskIndex ? 'active' : ''}`}
                                                        onClick={() => setTaskIndex(i)}
                                                    >
                                                        <span className="task-mark">
                                                            {done ? (
                                                                <Check {...iconProps} size={16} />
                                                            ) : (
                                                                <Square {...iconProps} size={16} />
                                                            )}
                                                        </span>
                                                        {task.title}
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </>
                            ) : (
                                <ul className="task-list">
                                    {allLessons.map((lesson, i) => (
                                        <li key={lesson.id}>
                                            <button
                                                className={`task-item ${i === lessonIndex ? 'active' : ''}`}
                                                onClick={() => setLessonIndex(i)}
                                            >
                                                {lesson.title}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </aside>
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
                            <section className="panel editor-panel">
                                <div className="panel-header">
                                    <h3 className="panel-title">Редактор кода</h3>
                                </div>
                                <div className="panel-body">
                                    <div className="editor-actions">
                                        {!isRunning ? (
                                            <button className="btn" onClick={runCode} disabled={!isReady}>
                                                <Play {...iconProps} />
                                                {buttonLabel}
                                            </button>
                                        ) : (
                                            <button className="btn btn-danger" onClick={stopExecution}>
                                                <Ban {...iconProps} />
                                                Остановить
                                            </button>
                                        )}
                                    </div>

                                    <div className="editor-wrapper">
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

                                    <div className="stdin-field">
                                        <label className="stdin-label">
                                            Входные данные (stdin, по одной строке на каждый input()):
                                        </label>
                                        <textarea
                                            className="stdin-textarea"
                                            value={stdin}
                                            onChange={(e) => setStdin(e.target.value)}
                                            rows={3}
                                            spellCheck={false}
                                            placeholder={'Например:\n2\n3'}
                                        />
                                    </div>
                                </div>
                            </section>

                            <section className="panel output-panel">
                                <div className="panel-header">
                                    <h3 className="panel-title">Вывод</h3>
                                </div>
                                <div className="panel-body">
                                    <pre className="output-pre">{output || 'Здесь появится результат...'}</pre>

                                    {status === 'pass' && (
                                        <p className="status status-pass">
                                            <Check {...iconProps} />
                                            Верно
                                        </p>
                                    )}
                                    {status === 'fail' && (
                                        <div className="status status-fail">
                                            <p className="status-title">
                                                <X {...iconProps} />
                                                Неверно
                                            </p>
                                            <ul className="status-list">
                                                {failures.map((f, i) => (
                                                    <li key={i}>{f.message}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {resultImages.length > 0 && (
                                        <div style={{ marginTop: 'var(--space-4)' }}>
                                            <h4 className="history-title">Изображения</h4>
                                            <div
                                                style={{
                                                    display: 'flex',
                                                    flexWrap: 'wrap',
                                                    gap: 'var(--space-3)',
                                                    marginTop: 'var(--space-2)',
                                                }}
                                            >
                                                {resultImages.map((img, i) => (
                                                    <figure key={i} style={{ margin: 0 }}>
                                                        <img
                                                            src={`data:image/png;base64,${img.base64}`}
                                                            alt={img.label}
                                                            className="lesson-image"
                                                            style={{ maxWidth: 240 }}
                                                        />
                                                        <figcaption
                                                            style={{
                                                                fontSize: 'var(--fs-sm)',
                                                                color: 'var(--text-muted)',
                                                                marginTop: 4,
                                                            }}
                                                        >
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
                            </section>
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