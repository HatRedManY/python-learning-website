import type { RunRecord } from '../lib/history';

type Props = {
    records: RunRecord[];
    onClear?: () => void;
};

export function HistoryPanel({ records, onClear }: Props) {
    if (records.length === 0) return null;

    return (
        <div
            style={{
                marginTop: '1rem',
                borderTop: '1px solid #eee',
                paddingTop: '0.75rem',
            }}
        >
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '0.5rem',
                }}
            >
                <h4 style={{ margin: 0 }}>История запусков</h4>
                {onClear && (
                    <button onClick={onClear} style={{ fontSize: '0.8em' }}>
                        Очистить
                    </button>
                )}
            </div>

            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {records.map((r) => (
                    <li
                        key={r.id}
                        style={{
                            border: '1px solid #eee',
                            borderRadius: 4,
                            padding: '0.4rem',
                            marginBottom: '0.3rem',
                            fontSize: '0.85em',
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>{r.passed ? '✅' : '❌'}</span>
                            <span style={{ color: '#666' }}>
                                {new Date(r.timestamp).toLocaleTimeString()}
                            </span>
                        </div>

                        <div
                            style={{
                                fontFamily: 'monospace',
                                whiteSpace: 'pre-wrap',
                                color: '#444',
                                marginTop: '0.2rem',
                            }}
                        >
                            {r.code.slice(0, 60)}
                            {r.code.length > 60 ? '…' : ''}
                        </div>

                        {(r.error || r.stdout) && (
                            <div
                                style={{
                                    color: r.error ? 'crimson' : '#333',
                                    marginTop: '0.2rem',
                                    fontSize: '0.9em',
                                    whiteSpace: 'pre-wrap',
                                }}
                            >
                                {(r.error || r.stdout).slice(0, 80)}
                            </div>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}