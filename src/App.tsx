import { useEffect, useRef, useState } from 'react';
import './App.css';

type WorkerMessage =
    | { type: 'ready' }
    | { type: 'result'; success: boolean; stdout: string; stderr: string; error?: string };

const STARTER_CODE = `print("Hello, world!")`;

function App() {
    const workerRef = useRef<Worker | null>(null);
    const [code, setCode] = useState(STARTER_CODE);
    const [output, setOutput] = useState('');
    const [isReady, setIsReady] = useState(false);
    const [isRunning, setIsRunning] = useState(false);

    useEffect(() => {
        const worker = new Worker(new URL('./python.worker.ts', import.meta.url), { type: 'module' });

        worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
            const message = event.data;
            if (message.type === 'ready') { setIsReady(true); return; }
            if (message.type === 'result') {
                setIsRunning(false);
                let displayText = '';
                if (message.stdout) displayText += message.stdout;
                if (message.stderr) displayText += message.stderr;
                if (!message.stderr && message.error) displayText += message.error;
                setOutput(displayText || '(нет вывода)');
            }
        };

        worker.onerror = (err) => { setIsRunning(false); setOutput(`Ошибка воркера: ${err.message}`); };
        workerRef.current = worker;

        return () => { worker.terminate(); workerRef.current = null; };
    }, []);

    const runCode = () => {
        if (!workerRef.current || !isReady || isRunning) return;
        setIsRunning(true);
        setOutput('Выполнение...');
        workerRef.current.postMessage({ type: 'run', code });
    };

    const buttonLabel = !isReady ? 'Загрузка Python...' : isRunning ? 'Выполнение...' : 'Запустить';

    return (
        <div style={{ display: 'flex', height: '100vh' }}>
            {/* Панель с заданием */}
            <div style={{ width: '30%', borderRight: '1px solid #ccc', padding: '1rem' }}>
                <h2>Задание</h2>
                <p>Напишите программу, которая выводит "Hello, world!".</p>
            </div>

            {/* Редактор кода и вывод */}
            <div style={{ width: '70%', display: 'flex', flexDirection: 'column' }}>
                <div style={{ flex: 1, padding: '1rem', borderBottom: '1px solid #ccc' }}>
                    {/* Здесь будет редактор кода */}
                    <h3>Редактор кода</h3>
                    <button onClick={runCode} disabled={!isReady || isRunning}>{buttonLabel}</button>
                    <textarea value={code} onChange={(e) => setCode(e.target.value)} style={{ width: '100%', height: '200px' }} placeholder="Ваш код на Python..." />
                </div>
                <div style={{ flex: 1, padding: '1rem' }}>
                    {/* Здесь будет вывод */}
                    <h3>Вывод</h3>
                    <pre>{output || 'Здесь появится результат...'}</pre>
                </div>
            </div>
        </div>
    );
}

export default App;