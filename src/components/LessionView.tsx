import type { Lesson } from '../types';

type Props = {
    lesson: Lesson;
    onGoToTask?: () => void;
};

export function LessonView({ lesson, onGoToTask }: Props) {
    return (
        <div style={{ padding: '1rem', overflowY: 'auto', height: '100%', boxSizing: 'border-box' }}>
            <h1>{lesson.title}</h1>
            <p style={{ color: '#666' }}>{lesson.description}</p>
            <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{lesson.content}</pre>
            {lesson.relatedTaskId && onGoToTask && (
                <button onClick={onGoToTask} style={{ marginTop: '1rem' }}>
                    Перейти к заданию →
                </button>
            )}
        </div>
    );
}