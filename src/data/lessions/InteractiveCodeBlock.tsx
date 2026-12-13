import { useState } from 'react';
import { usePythonWorker } from './PythonWorkerContext';

export function InteractiveCodeBlock({ starterCode, output, caption }: { starterCode: string, output: string, caption?: string }) {
    const { isReady, run } = usePythonWorker();
    const [code, setCode] = useState(starterCode);
    const [result, setResult] = useState<any>(null);
    const [running, setRunning] = useState(false);

    const handleRun = async () => {
        setRunning(true); setResult(null);
        const res = await run(code, output as any);
        setResult(res); setRunning(false);
    };

    return (
        <div style={{ margin: '1rem 0', border: '1px solid #ddd', borderRadius: 6 }}>
            <textarea
                value={code} onChange={(e) => setCode(e.target.value)} spellCheck={false}
                style={{ width: '100%', height: 120, fontFamily: 'monospace', padding: 8, border: 'none', borderBottom: '1px solid #ddd' }}
            />
            <div style={{ padding: 8, display: 'flex', gap: 10, alignItems: 'center' }}>
                <button onClick={handleRun} disabled={!isReady || running}>{running ? '...' : 'Запустить'}</button>
                {caption && <span style={{ fontSize: '0.9em', color: '#666' }}>{caption}</span>}
            </div>
            {result?.error && <div style={{ color: 'red', padding: 8 }}>{result.error}</div>}
            {output === 'stdout' && result?.stdout && <pre style={{ padding: 8, background: '#f6f8fa' }}>{result.stdout}</pre>}
        </div>
    );
}