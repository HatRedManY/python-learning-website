import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { PlaygroundEditorPanel } from './PlaygroundEditorPanel';
import { PlaygroundOutputPanel } from './PlaygroundOutputPanel';
import { usePlaygroundStorage } from '../hooks/usePlaygroundStorage';
import { usePlaygroundRunner } from '../hooks/usePlaygroundRunner';
import { clearHistory, type RunRecord } from '../lib/history';
import { downloadPythonFile } from '../lib/playgroundFiles';
import type { ImageResult } from '../types';

type Props = {
    history: RunRecord[];
    setHistory: Dispatch<SetStateAction<RunRecord[]>>;
};

export function PlaygroundWorkspace({ history, setHistory }: Props) {
    const { code, setCode, stdin, setStdin, packages, setPackages } =
        usePlaygroundStorage();
    const [output, setOutput] = useState('');
    const [resultImages, setResultImages] = useState<ImageResult[]>([]);

    const { isReady, isRunning, runCode, stopExecution } = usePlaygroundRunner({
        code,
        stdin,
        packages,
        setOutput,
        setResultImages,
        setHistory,
    });

    const handleClear = () => {
        setCode('');
        setStdin('');
        setOutput('');
        setResultImages([]);
    };

    return (
        <>
            <PlaygroundEditorPanel
                code={code}
                onCodeChange={setCode}
                stdin={stdin}
                onStdinChange={setStdin}
                packages={packages}
                onPackagesChange={setPackages}
                isReady={isReady}
                isRunning={isRunning}
                onRun={runCode}
                onStop={stopExecution}
                onClear={handleClear}
                onExport={() => downloadPythonFile(code)}
                onImport={(text) => setCode(text)}
            />
            <PlaygroundOutputPanel
                output={output}
                resultImages={resultImages}
                history={history}
                onClearHistory={() => setHistory(clearHistory())}
                onRestoreHistory={(record) => {
                    setCode(record.code);
                    setOutput(record.stdout || record.error || '(нет вывода)');
                }}
            />
        </>
    );
}