import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { Play, Ban, Eraser } from 'lucide-react';
import { mediumIconProps } from '../lib/icons';

const PACKAGE_OPTIONS = [
    { id: 'numpy', label: 'NumPy' },
    { id: 'pillow', label: 'Pillow' },
    { id: 'matplotlib', label: 'Matplotlib' },
];

type Props = {
    code: string;
    onCodeChange: (value: string) => void;
    stdin: string;
    onStdinChange: (value: string) => void;
    packages: string[];
    onPackagesChange: (packages: string[]) => void;
    isReady: boolean;
    isRunning: boolean;
    onRun: () => void;
    onStop: () => void;
    onClear: () => void;
};

export function PlaygroundEditorPanel({
    code,
    onCodeChange,
    stdin,
    onStdinChange,
    packages,
    onPackagesChange,
    isReady,
    isRunning,
    onRun,
    onStop,
    onClear,
}: Props) {
    const togglePackage = (id: string) => {
        if (packages.includes(id)) {
            onPackagesChange(packages.filter((p) => p !== id));
        } else {
            onPackagesChange([...packages, id]);
        }
    };

    return (
        <section className="panel editor-panel">
            <div className="panel-header">
                <h3 className="panel-title">Песочница</h3>
            </div>
            <div className="panel-body">
                <div className="editor-actions">
                    {!isRunning ? (
                        <button className="btn" onClick={onRun} disabled={!isReady}>
                            <Play {...mediumIconProps} />
                            {isReady ? 'Запустить' : 'Загрузка Python...'}
                        </button>
                    ) : (
                        <button className="btn btn-danger" onClick={onStop}>
                            <Ban {...mediumIconProps} />
                            Остановить
                        </button>
                    )}
                    <button className="btn btn-sm" onClick={onClear}>
                        <Eraser {...mediumIconProps} />
                        Очистить
                    </button>
                </div>

                <div className="editor-wrapper">
                    <CodeMirror
                        value={code}
                        height="240px"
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

                <div className="stdin-field">
                    <label className="stdin-label">Пакеты Pyodide:</label>
                    <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                        {PACKAGE_OPTIONS.map((option) => (
                            <label key={option.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <input
                                    type="checkbox"
                                    checked={packages.includes(option.id)}
                                    onChange={() => togglePackage(option.id)}
                                />
                                {option.label}
                            </label>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}