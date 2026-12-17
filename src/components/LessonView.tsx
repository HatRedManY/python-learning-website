import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { ArrowRight } from 'lucide-react';
import type { Lesson } from '../types';
import 'highlight.js/styles/github.css';
import { PythonWorkerProvider } from '../data/lessons/PythonWorkerContext';
import { InteractiveCodeBlock } from '../data/lessons/InteractiveCodeBlock';

type Props = {
    lesson: Lesson;
    onGoToTask?: () => void;
};

export function LessonView({ lesson, onGoToTask }: Props) {
    return (
        <PythonWorkerProvider>
            <div className="lesson-page">
                <h1 className="lesson-title">{lesson.title}</h1>
                <p className="lesson-description">{lesson.description}</p>

                {lesson.blocks.map((block, i) => {
                    if (block.type === 'markdown') {
                        return (
                            <div key={i} className="lesson-content">
                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm]}
                                    rehypePlugins={[rehypeHighlight]}
                                >
                                    {block.content}
                                </ReactMarkdown>
                            </div>
                        );
                    }

                    if (block.type === 'image') {
                        return (
                            <img
                                key={i}
                                className="lesson-image"
                                src={block.src}
                                alt={block.alt ?? ''}
                            />
                        );
                    }

                    if (block.type === 'code') {
                        return (
                            <InteractiveCodeBlock
                                key={i}
                                starterCode={block.starterCode}
                                output={block.output}
                                caption={block.caption}
                            />
                        );
                    }

                    return null;
                })}

                {lesson.relatedTaskId && onGoToTask && (
                    <button className="btn btn-primary" onClick={onGoToTask}>
                        Перейти к заданию
                        <ArrowRight
                            size={20}
                            strokeWidth={3.5}
                            strokeLinecap="square"
                            strokeLinejoin="miter"
                        />
                    </button>
                )}
            </div>
        </PythonWorkerProvider>
    );
}