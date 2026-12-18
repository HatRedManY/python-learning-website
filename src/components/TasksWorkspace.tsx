import { TaskEditorPanel } from './TaskEditorPanel';
import { OutputPanel } from './OutputPanel';
import type { Status } from '../hooks/useCurrentTask';
import type { CheckResult } from '../lib/checkTask';
import type { ImageResult } from '../types';
import type { RunRecord } from '../lib/history';

type Props = {
    code: string;
    onCodeChange: (value: string) => void;
    stdin: string;
    onStdinChange: (value: string) => void;
    isReady: boolean;
    isRunning: boolean;
    onRun: () => void;
    onStop: () => void;
    output: string;
    status: Status;
    failures: CheckResult[];
    resultImages: ImageResult[];
    history: RunRecord[];
    onClearHistory: () => void;
    onRestoreHistory: (record: RunRecord) => void;
};

export function TasksWorkspace({
    code,
    onCodeChange,
    stdin,
    onStdinChange,
    isReady,
    isRunning,
    onRun,
    onStop,
    output,
    status,
    failures,
    resultImages,
    history,
    onClearHistory,
    onRestoreHistory,
}: Props) {
    return (
        <>
            <TaskEditorPanel
                code={code}
                onCodeChange={onCodeChange}
                stdin={stdin}
                onStdinChange={onStdinChange}
                isReady={isReady}
                isRunning={isRunning}
                onRun={onRun}
                onStop={onStop}
            />
            <OutputPanel
                output={output}
                status={status}
                failures={failures}
                resultImages={resultImages}
                history={history}
                onClearHistory={onClearHistory}
                onRestoreHistory={onRestoreHistory}
            />
        </>
    );
}