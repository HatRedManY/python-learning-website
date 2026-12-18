import { useRef } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { Play, Ban, Eraser } from 'lucide-react';
import { readPythonFile } from '../lib/playgroundFiles';

const iconProps = {
    size: 18,
    strokeWidth: 3.5,
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
};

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
    onExport?: () => void;
    onImport?: (text: string) => void;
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
    onExport,
    onImport,
}: Props) {
    const fileInputRef = useRef<HTMLInputElement>(null);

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
                            <Play {...iconProps} />
                            {isReady ? 'Запустить' : 'Загрузка Python...'}
                        </button>
                    ) : (
                        <button className="btn btn-danger" onClick={onStop}>
                            <Ban {...iconProps} />
                            Остановить
                        </button>
                    )}
                    <button className="btn btn-sm" onClick={onClear}>
                        <Eraser {...iconProps} />
                        Очистить
                    </button>
                    {onExport && (
                        <button className="btn btn-sm" onClick={onExport}>
                            Скачать .py
                        </button>
                    )}
                    {onImport && (
                        <>
                            <button
                                className="btn btn-sm"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                Загрузить .py
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".py"
                                style={{ display: 'none' }}
                                onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        const text = await readPythonFile(file);
                                        onImport(text);
                                    }
                                    e.target.value = '';
                                }}
                            />
                        </>
                    )}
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
                            <label
                                key={option.id}
                                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                            >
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