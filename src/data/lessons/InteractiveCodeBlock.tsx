import { useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { usePythonWorker } from './PythonWorkerContext';

type Props = {
    starterCode: string;
    output: string;
    caption?: string;
};

export function InteractiveCodeBlock({ starterCode, output, caption }: Props) {
    const { isReady, run, stop } = usePythonWorker();
    const [code, setCode] = useState(starterCode);
    const [result, setResult] = useState<any>(null);
    const [running, setRunning] = useState(false);

    const handleRun = async () => {
        if (!isReady || running) return;
        setRunning(true);
        setResult(null);
        const res = await run(code, output as any);
        setResult(res);
        setRunning(false);
    };

    const handleStop = () => {
        stop();
        setResult({ error: 'Выполнение остановлено пользователем' });
        setRunning(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            void handleRun();
        }
    };

    return (
        <div style={{ margin: '1rem 0', border: '1px solid #ddd', borderRadius: 6 }}>
            <div style={{ borderBottom: '1px solid #ddd' }} onKeyDown={handleKeyDown}>
                <CodeMirror
                    value={code}
                    height="120px"
                    extensions={[python()]}
                    onChange={(value) => setCode(value)}
                />
            </div>

            <div style={{ padding: 8, display: 'flex', gap: 10, alignItems: 'center' }}>
                {!running ? (
                    <button onClick={handleRun} disabled={!isReady}>
                        {!isReady ? 'Загрузка...' : 'Запустить (Ctrl+Enter)'}
                    </button>
                ) : (
                    <button onClick={handleStop}>Остановить</button>
                )}
                {caption && (
                    <span style={{ fontSize: '0.9em', color: '#666' }}>{caption}</span>
                )}
            </div>

            {result?.timeout && (
                <div style={{ color: 'crimson', padding: 8 }}>
                    Превышено время выполнения
                </div>
            )}

            {!result?.timeout && result?.error && (
                <div style={{ color: 'red', padding: 8 }}>{result.error}</div>
            )}

            {output === 'stdout' && result?.stdout && (
                <pre style={{ padding: 8, background: '#f6f8fa', margin: 0 }}>
                    {result.stdout}
                </pre>
            )}

            {result?.base64 && (
                <div style={{ padding: 8, textAlign: 'center' }}>
                    <img
                        src={`data:image/png;base64,${result.base64}`}
                        alt="Результат"
                        style={{ maxWidth: '100%', border: '1px solid #eee', borderRadius: 4 }}
                    />
                </div>
            )}
        </div>
    );
}