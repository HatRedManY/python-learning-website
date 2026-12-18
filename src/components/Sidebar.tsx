import { Check, Square } from 'lucide-react';
import type { Lesson } from '../types';
import { tasks as taskList } from '../data/tasks';

type TaskItem = (typeof taskList)[number];

const iconProps = {
    size: 16,
    strokeWidth: 3.5,
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
};

type Props = {
    mode: 'tasks' | 'lessons';
    tasks: TaskItem[];
    currentTask: TaskItem;
    taskIndex: number;
    completedTasks: string[];
    onSelectTask: (index: number) => void;
    onPrevTask: () => void;
    onNextTask: () => void;
    allLessons: Lesson[];
    lessonIndex: number;
    onSelectLesson: (index: number) => void;
};

export function Sidebar({
    mode,
    tasks,
    currentTask,
    taskIndex,
    completedTasks,
    onSelectTask,
    onPrevTask,
    onNextTask,
    allLessons,
    lessonIndex,
    onSelectLesson,
}: Props) {
    return (
        <aside className="sidebar">
            <div className="panel-header">
                <span className="panel-title">
                    {mode === 'tasks' ? 'Задания' : 'Уроки'}
                </span>
            </div>
            <div className="sidebar-inner">
                {mode === 'tasks' ? (
                    <>
                        <div className="task-counter">
                            Задание {taskIndex + 1} из {tasks.length}
                        </div>
                        <h2 className="task-title">{currentTask.title}</h2>
                        <p className="task-description">{currentTask.description}</p>

                        {currentTask.sampleImage && (
                            <div style={{ marginBottom: 'var(--space-3)' }}>
                                <img
                                    src={currentTask.sampleImage}
                                    alt="Исходное изображение"
                                    className="lesson-image"
                                />
                            </div>
                        )}

                        <div className="nav-row">
                            <button className="btn btn-sm" onClick={onPrevTask} disabled={tasks.length < 2}>
                                Назад
                            </button>
                            <button className="btn btn-sm" onClick={onNextTask} disabled={tasks.length < 2}>
                                Следующее
                            </button>
                        </div>

                        <ul className="task-list">
                            {tasks.map((task, i) => {
                                const done = completedTasks.includes(task.id);
                                return (
                                    <li key={task.id}>
                                        <button
                                            className={`task-item ${i === taskIndex ? 'active' : ''}`}
                                            onClick={() => onSelectTask(i)}
                                        >
                                            <span className="task-mark">
                                                {done ? (
                                                    <Check {...iconProps} />
                                                ) : (
                                                    <Square {...iconProps} />
                                                )}
                                            </span>
                                            {task.title}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </>
                ) : (
                    <ul className="task-list">
                        {allLessons.map((lesson, i) => (
                            <li key={lesson.id}>
                                <button
                                    className={`task-item ${i === lessonIndex ? 'active' : ''}`}
                                    onClick={() => onSelectLesson(i)}
                                >
                                    {lesson.title}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </aside>
    );
}