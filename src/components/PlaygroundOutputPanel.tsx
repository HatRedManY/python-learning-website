import { HistoryPanel } from './HistoryPanel';
import type { ImageResult } from '../types';
import type { RunRecord } from '../lib/history';

type Props = {
    output: string;
    resultImages: ImageResult[];
    history: RunRecord[];
    onClearHistory: () => void;
    onRestoreHistory: (record: RunRecord) => void;
};

export function PlaygroundOutputPanel({
    output,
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