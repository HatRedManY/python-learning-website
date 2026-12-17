import { useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { Play, Ban } from 'lucide-react';
import { usePythonWorker } from './PythonWorkerContext';

type Props = {
    starterCode: string;
    output: string;
    caption?: string;
};

const iconProps = {
    size: 16,
    strokeWidth: 3.5,
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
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
        <div className="interactive-block">
            <div className="interactive-editor" onKeyDown={handleKeyDown}>
                <CodeMirror
                    value={code}
                    height="120px"
                    extensions={[python()]}
                    onChange={(value) => setCode(value)}
                />
            </div>

            <div className="interactive-actions">
                {!running ? (
                    <button className="btn btn-sm" onClick={handleRun} disabled={!isReady}>
                        <Play {...iconProps} />
                        {!isReady ? 'Загрузка...' : 'Запустить (Ctrl+Enter)'}
                    </button>
                ) : (
                    <button className="btn btn-danger btn-sm" onClick={handleStop}>
                        <Ban {...iconProps} />
                        Остановить
                    </button>
                )}
                {caption && <span className="interactive-caption">{caption}</span>}
            </div>

            {result?.timeout && (
                <div className="interactive-error">Превышено время выполнения</div>
            )}

            {!result?.timeout && result?.error && (
                <div className="interactive-error">{result.error}</div>
            )}

            {output === 'stdout' && result?.stdout && (
                <pre className="output-pre interactive-output">{result.stdout}</pre>
            )}

            {result?.base64 && (
                <div className="interactive-image">
                    <img src={`data:image/png;base64,${result.base64}`} alt="Результат" />
                </div>
            )}
        </div>
    );
}