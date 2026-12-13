import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import type { Lesson } from '../types';
import 'highlight.js/styles/github.css';

type Props = {
    lesson: Lesson;
    onGoToTask?: () => void;
};

export function LessonView({ lesson, onGoToTask }: Props) {
    return (
        <div style={{ padding: '1rem', overflowY: 'auto', height: '100%', boxSizing: 'border-box' }}>
            <h1>{lesson.title}</h1>
            <p style={{ color: '#666' }}>{lesson.description}</p>

            {lesson.blocks.map((block, i) => {
                if (block.type === 'markdown') {
                    return (
                        <div key={i} className="lesson-content">
                            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                                {block.content}
                            </ReactMarkdown>
                        </div>
                    );
                }
                if (block.type === 'image') {
                    return <img key={i} src={block.src} alt={block.alt ?? ''} style={{ maxWidth: '100%' }} />;
                }

                return null;
            })}

            {lesson.relatedTaskId && onGoToTask && (
                <button onClick={onGoToTask} style={{ marginTop: '1rem' }}>
                    Перейти к заданию →
                </button>
            )}
        </div>
    );
}