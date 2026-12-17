import { Check, X } from 'lucide-react';
import type { RunRecord } from '../lib/history';

type Props = {
    records: RunRecord[];
    onClear?: () => void;
    onRestore?: (record: RunRecord) => void;
};

const iconProps = {
    size: 16,
    strokeWidth: 3.5,
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
};

export function HistoryPanel({ records, onClear, onRestore }: Props) {
    if (records.length === 0) return null;

    return (
        <div className="history-panel">
            <div className="history-header">
                <h4 className="history-title">История запусков</h4>
                {onClear && (
                    <button className="history-clear" onClick={onClear}>
                        Очистить
                    </button>
                )}
            </div>

            <ul className="history-list">
                {records.map((r) => (
                    <li key={r.id} className="history-item">
                        <div className="history-row">
                            <span className="history-mark">
                                {r.passed ? <Check {...iconProps} /> : <X {...iconProps} />}
                            </span>
                            <span className="history-time">
                                {new Date(r.timestamp).toLocaleTimeString()}
                            </span>
                        </div>

                        <div className="history-code">
                            {r.code.slice(0, 60)}
                            {r.code.length > 60 ? '…' : ''}
                        </div>

                        {(r.error || r.stdout) && (
                            <div className={`history-output ${r.error ? 'error' : ''}`}>
                                {(r.error || r.stdout).slice(0, 80)}
                            </div>
                        )}

                        {onRestore && (
                            <button
                                className="history-restore"
                                onClick={() => onRestore(r)}
                            >
                                Восстановить код
                            </button>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}