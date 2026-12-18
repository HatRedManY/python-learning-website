export type Mode = 'home' | 'tasks' | 'lessons' | 'playground';

type Props = {
    mode: Mode;
    onModeChange: (mode: Mode) => void;
};

export function AppHeader({ mode, onModeChange }: Props) {
    return (
        <header className="app-header">
            <button
                type="button"
                className="app-brand"
                onClick={() => onModeChange('home')}
            >
                <span className="app-brand-mark">Py</span>
                Python Lab
            </button>

            <div className="tabs">
                <button
                    className={`btn btn-sm ${mode === 'home' ? 'btn-primary' : ''}`}
                    onClick={() => onModeChange('home')}
                >
                    Главная
                </button>
                <button
                    className={`btn btn-sm ${mode === 'tasks' ? 'btn-primary' : ''}`}
                    onClick={() => onModeChange('tasks')}
                >
                    Задания
                </button>
                <button
                    className={`btn btn-sm ${mode === 'lessons' ? 'btn-primary' : ''}`}
                    onClick={() => onModeChange('lessons')}
                >
                    Уроки
                </button>
                <button
                    className={`btn btn-sm ${mode === 'playground' ? 'btn-primary' : ''}`}
                    onClick={() => onModeChange('playground')}
                >
                    Песочница
                </button>
            </div>
        </header>
    );
}