import { Play, BookOpen, Terminal, CheckCircle2, Layers, Image as ImageIcon, FlaskConical } from 'lucide-react';

type Props = {
    totalTasks: number;
    completedTasks: number;
    totalLessons: number;
    onStartTasks: () => void;
    onOpenLessons: () => void;
    onOpenPlayground: () => void;
};

const iconProps = {
    size: 22,
    strokeWidth: 3.5,
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
};

export function HomeView({
    totalTasks,
    completedTasks,
    totalLessons,
    onStartTasks,
    onOpenLessons,
    onOpenPlayground,
}: Props) {
    const progressPercent =
        totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return (
        <div className="home-view">
            <section className="home-hero">
                <div className="home-badge">PYTHON 3.12 • PYODIDE WASM • БЕЗ УСТАНОВКИ</div>
                <h1 className="home-title">
                    УЧИ PYTHON
                    <br />
                    ПРЯМО В БРАУЗЕРЕ
                </h1>
                <p className="home-subtitle">
                    Интерактивная платформа: редактор кода, автоматическая проверка решений
                    и валидаторы, работа с NumPy, Pillow и Matplotlib — всё выполняется
                    локально в браузере.
                </p>

                <div className="home-actions">
                    <button className="btn btn-primary" onClick={onStartTasks}>
                        <Play {...iconProps} />
                        Перейти к заданиям
                    </button>
                    <button className="btn" onClick={onOpenLessons}>
                        <BookOpen {...iconProps} />
                        Открыть уроки
                    </button>
                    <button className="btn" onClick={onOpenPlayground}>
                        <FlaskConical {...iconProps} />
                        Песочница
                    </button>
                </div>
            </section>

            <section className="home-stats">
                <div className="home-stat">
                    <span className="home-stat-label">ЗАДАНИЙ</span>
                    <span className="home-stat-value">{totalTasks}</span>
                </div>
                <div className="home-stat">
                    <span className="home-stat-label">РЕШЕНО</span>
                    <span className="home-stat-value">
                        {completedTasks} / {totalTasks}
                    </span>
                </div>
                <div className="home-stat">
                    <span className="home-stat-label">ПРОГРЕСС</span>
                    <span className="home-stat-value">{progressPercent}%</span>
                </div>
                <div className="home-stat">
                    <span className="home-stat-label">УРОКОВ</span>
                    <span className="home-stat-value">{totalLessons}</span>
                </div>
            </section>

            <section className="home-features">
                <article className="home-feature">
                    <Terminal {...iconProps} />
                    <h3>Редактор и запуск</h3>
                    <p>
                        Подсветка синтаксиса Python, поддержка stdin, ограничение времени
                        выполнения и кнопка остановки для бесконечных циклов.
                    </p>
                </article>

                <article className="home-feature">
                    <CheckCircle2 {...iconProps} />
                    <h3>Умная проверка</h3>
                    <p>
                        Сравнение вывода с масками, анализ AST-дерева, тест-кейсы для функций
                        и кастомные Python-валидаторы для защиты от хардкода ответа.
                    </p>
                </article>

                <article className="home-feature">
                    <Layers {...iconProps} />
                    <h3>Уроки и практикум</h3>
                    <p>
                        Теория с интерактивными блоками кода, где можно менять примеры и
                        сразу видеть результат выполнения.
                    </p>
                </article>

                <article className="home-feature">
                    <ImageIcon {...iconProps} />
                    <h3>Графика и данные</h3>
                    <p>
                        Поддержка Pillow, NumPy и Matplotlib: обработка изображений, работа
                        с массивами и построение графиков прямо в браузере.
                    </p>
                </article>
            </section>

            <section className="home-stack">
                <span>PYTHON 3.12</span>
                <span>PYODIDE</span>
                <span>REACT + TYPESCRIPT</span>
                <span>EXPRESS API + DOCKER</span>
            </section>
        </div>
    );
}