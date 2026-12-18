import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { Play, Ban } from 'lucide-react';

const iconProps = {
    size: 18,
    strokeWidth: 3.5,
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
};

type Props = {
    code: string;
    onCodeChange: (value: string) => void;
    stdin: string;
    onStdinChange: (value: string) => void;
    isReady: boolean;
    isRunning: boolean;
    onRun: () => void;
    onStop: () => void;
};

export function TaskEditorPanel({
    code,
    onCodeChange,
    stdin,
    onStdinChange,
    isReady,
    isRunning,
    onRun,
    onStop,
}: Props) {
    const buttonLabel = !isReady ? 'Загрузка Python...' : 'Запустить';

    return (
        <section className="panel editor-panel">
            <div className="panel-header">
                <h3 className="panel-title">Редактор кода</h3>
            </div>
            <div className="panel-body">
                <div className="editor-actions">
                    {!isRunning ? (
                        <button className="btn" onClick={onRun} disabled={!isReady}>
                            <Play {...iconProps} />
                            {buttonLabel}
                        </button>
                    ) : (
                        <button className="btn btn-danger" onClick={onStop}>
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
                        onChange={onCodeChange}
                    />
                </div>

                <div className="stdin-field">
                    <label className="stdin-label">
                        Входные данные (stdin, по одной строке на каждый input()):
                    </label>
                    <textarea
                        className="stdin-textarea"
                        value={stdin}
                        onChange={(e) => onStdinChange(e.target.value)}
                        rows={3}
                        spellCheck={false}
                        placeholder={'Например:\n2\n3'}
                    />
                </div>
            </div>
        </section>
    );
}