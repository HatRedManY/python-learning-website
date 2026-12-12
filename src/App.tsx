import { useEffect, useRef, useState } from 'react';
import './App.css';
import { tasks } from './data/tasks';
import { checkOutput } from './lib/checkOutput';

type WorkerMessage =
    | { type: 'ready' }
    | { type: 'error'; message: string }
    | { type: 'result'; success: boolean; stdout: string; stderr: string; error?: string };

type Status = 'idle' | 'pass' | 'fail';

function App() {
    const workerRef = useRef<Worker | null>(null);
    const [taskIndex, setTaskIndex] = useState(0);
    const [code, setCode] = useState(tasks[0].starterCode);
    const [output, setOutput] = useState('');
    const [status, setStatus] = useState<Status>('idle');
    const [isReady, setIsReady] = useState(false);
    const [isRunning, setIsRunning] = useState(false);

    const currentTask = tasks[taskIndex];

    useEffect(() => {
        const worker = new Worker(new URL('./python.worker.ts', import.meta.url), { type: 'module' });

        worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
            const message = event.data;

            if (message.type === 'ready') {
                setIsReady(true);
                return;
            }

            if (message.type === 'error') {
                setIsRunning(false);
                setOutput(`Ошибка Pyodide: ${message.message}`);
                return;
            }

            if (message.type === 'result') {
                setIsRunning(false);

                let displayText = '';
                if (message.stdout) displayText += message.stdout;
                if (message.stderr) displayText += message.stderr;
                if (!message.stderr && message.error) displayText += message.error;
                setOutput(displayText || '(нет вывода)');

                const passed = message.success
                    && checkOutput(message.stdout, currentTask.expectedStdout, currentTask.comparison);
                setStatus(passed ? 'pass' : 'fail');
            }
        };

        worker.onerror = (err) => {
            setIsRunning(false);
            setOutput(`Ошибка воркера: ${err.message}`);
        };

        workerRef.current = worker;

        return () => {
            worker.terminate();
            workerRef.current = null;
        };
    }, []);

    useEffect(() => {
        setCode(tasks[taskIndex].starterCode);
        setOutput('');
        setStatus('idle');
    }, [taskIndex]);

    const runCode = () => {
        if (!workerRef.current || !isReady || isRunning) return;
        setIsRunning(true);
        setOutput('Выполнение...');
        setStatus('idle');
        workerRef.current.postMessage({ type: 'run', code });
    };

    const nextTask = () => {
        setTaskIndex((i) => (i + 1) % tasks.length);
    };

    const prevTask = () => {
        setTaskIndex((i) => (i - 1 + tasks.length) % tasks.length);
    };

    const buttonLabel = !isReady ? 'Загрузка Python...' : isRunning ? 'Выполнение...' : 'Запустить';

    return (
        <div style={{ display: 'flex', height: '100vh' }}>
            {/* Панель с заданием */}
            <div style={{ width: '30%', borderRight: '1px solid #ccc', padding: '1rem' }}>
                <h2>Задание {taskIndex + 1} из {tasks.length}</h2>
                <h3>{currentTask.title}</h3>
                <p>{currentTask.description}</p>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                    <button onClick={prevTask} disabled={tasks.length < 2}>Назад</button>
                    <button onClick={nextTask} disabled={tasks.length < 2}>Следующее</button>
                </div>
            </div>

            {/* Редактор кода и вывод */}
            <div style={{ width: '70%', display: 'flex', flexDirection: 'column' }}>
                <div style={{ flex: 1, padding: '1rem', borderBottom: '1px solid #ccc' }}>
                    {/* Здесь будет редактор кода */}
                    <h3>Редактор кода</h3>
                    <button onClick={runCode} disabled={!isReady || isRunning}>{buttonLabel}</button>
                    <textarea
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        spellCheck={false}
                        style={{ width: '100%', height: '200px', fontFamily: 'monospace' }}
                        placeholder="Ваш код на Python..."
                    />
                </div>
                <div style={{ flex: 1, padding: '1rem' }}>
                    {/* Здесь будет вывод */}
                    <h3>Вывод</h3>
                    <pre>{output || 'Здесь появится результат...'}</pre>
                    {status === 'pass' && <p style={{ color: 'green', fontWeight: 'bold' }}>✅ Верно</p>}
                    {status === 'fail' && <p style={{ color: 'crimson', fontWeight: 'bold' }}>❌ Неверно. Попробуйте ещё раз.</p>}
                </div>
            </div>
        </div>
    );
}

export default App;