import { Check, X } from 'lucide-react';
import { HistoryPanel } from './HistoryPanel';
import type { CheckResult } from '../lib/checkTask';
import type { ImageResult } from '../types';
import type { RunRecord } from '../lib/history';

const iconProps = {
    size: 18,
    strokeWidth: 3.5,
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
};

type Status = 'idle' | 'pass' | 'fail';

type Props = {
    output: string;
    status: Status;
    failures: CheckResult[];
    resultImages: ImageResult[];
    history: RunRecord[];
    onClearHistory: () => void;
    onRestoreHistory: (record: RunRecord) => void;
};

export function OutputPanel({
    output,
    status,
    failures,
    resultImages,
    history,
    onClearHistory,
    onRestoreHistory,
}: Props) {
    return (
        <section className="panel output-panel">
            <div className="panel-header">
                <h3 className="panel-title">Вывод</h3>
            </div>
            <div className="panel-body">
                <pre className="output-pre">{output || 'Здесь появится результат...'}</pre>

                {status === 'pass' && (
                    <p className="status status-pass">
                        <Check {...iconProps} />
                        Верно
                    </p>
                )}

                {status === 'fail' && (
                    <div className="status status-fail">
                        <p className="status-title">
                            <X {...iconProps} />
                            Неверно
                        </p>
                        <ul className="status-list">
                            {failures.map((f, i) => (
                                <li key={i}>{f.message}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {resultImages.length > 0 && (
                    <div style={{ marginTop: 'var(--space-4)' }}>
                        <h4 className="history-title">Изображения</h4>
                        <div
                            style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: 'var(--space-3)',
                                marginTop: 'var(--space-2)',
                            }}
                        >
                            {resultImages.map((img, i) => (
                                <figure key={i} style={{ margin: 0 }}>
                                    <img
                                        src={`data:image/png;base64,${img.base64}`}
                                        alt={img.label}
                                        className="lesson-image"
                                        style={{ maxWidth: 240 }}
                                    />
                                    <figcaption
                                        style={{
                                            fontSize: 'var(--fs-sm)',
                                            color: 'var(--text-muted)',
                                            marginTop: 4,
                                        }}
                                    >
                                        {img.label}
                                    </figcaption>
                                </figure>
                            ))}
                        </div>
                    </div>
                )}

                <HistoryPanel
                    records={history}
                    onClear={onClearHistory}
                    onRestore={onRestoreHistory}
                />
            </div>
        </section>
    );
}