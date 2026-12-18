import { useState } from 'react';
import './App.css';
import { tasks } from './data/tasks';
import { LessonView } from './components/LessonView';
import { HomeView } from './components/HomeView';
import { AppHeader, type Mode } from './components/AppHeader';
import { Sidebar } from './components/Sidebar';
import { TasksWorkspace } from './components/TasksWorkspace';
import { saveTaskCode } from './lib/progress';
import {
    clearHistory,
    loadHistory,
    type RunRecord,
} from './lib/history';
import { allLessons } from './data/lessons';
import { useProgressSync } from './hooks/useProgressSync';
import { useCurrentTask } from './hooks/useCurrentTask';
import { useTaskRunner } from './hooks/useTaskRunner';
import { restoreFromHistory } from './lib/restoreHistory';

function App() {
    const [mode, setMode] = useState<Mode>('home');
    const [taskIndex, setTaskIndex] = useState(0);
    const [lessonIndex, setLessonIndex] = useState(0);
    const [history, setHistory] = useState(() => loadHistory());

    const currentTask = tasks[taskIndex];

    const {
        code,
        setCode,
        stdin,
        setStdin,
        output,
        setOutput,
        status,
        setStatus,
        failures,
        setFailures,
        resultImages,
        setResultImages,
    } = useCurrentTask(currentTask);

    const { completedTasks, setCompletedTasks } = useProgressSync(code);

    const { isReady, isRunning, runCode, stopExecution } = useTaskRunner({
        currentTask,
        code,
        stdin,
        setOutput,
        setStatus,
        setFailures,
        setResultImages,
        setHistory,
        setCompletedTasks,
    });

    const handleRestoreFromHistory = (record: RunRecord) => {
        restoreFromHistory({
            record,
            tasks,
            currentTaskId: currentTask.id,
            currentTaskIndex: taskIndex,
            saveTaskCode,
            onSwitchTask: (idx) => {
                setTaskIndex(idx);
                setMode('tasks');
            },
            onSelectSameTask: () => setMode('tasks'),
            onApplyOutput: (stdoutText, passed, error) => {
                setCode(record.code);
                setOutput(stdoutText);
                setStatus(passed ? 'pass' : 'fail');
                setFailures(
                    passed
                        ? []
                        : [{ type: 'output', passed: false, message: error ?? 'Запуск из истории' }],
                );
            },
        });
    };

    const nextTask = () => setTaskIndex((i) => (i + 1) % tasks.length);
    const prevTask = () =>
        setTaskIndex((i) => (i - 1 + tasks.length) % tasks.length);

    return (
        <div className="app-shell">
            <AppHeader mode={mode} onModeChange={setMode} />

            <div className="app-layout">
                {mode !== 'home' && mode !== 'playground' && (
                    <Sidebar
                        mode={mode}
                        tasks={tasks}
                        currentTask={currentTask}
                        taskIndex={taskIndex}
                        completedTasks={completedTasks}
                        onSelectTask={setTaskIndex}
                        onPrevTask={prevTask}
                        onNextTask={nextTask}
                        allLessons={allLessons}
                        lessonIndex={lessonIndex}
                        onSelectLesson={setLessonIndex}
                    />
                )}

                <main className="main">
                    {mode === 'home' && (
                        <HomeView
                            totalTasks={tasks.length}
                            completedTasks={completedTasks.length}
                            totalLessons={allLessons.length}
                            onStartTasks={() => setMode('tasks')}
                            onOpenLessons={() => setMode('lessons')}
                        />
                    )}

                    {mode === 'tasks' && (
                        <TasksWorkspace
                            code={code}
                            onCodeChange={(value) => {
                                setCode(value);
                                saveTaskCode(currentTask.id, value);
                            }}
                            stdin={stdin}
                            onStdinChange={setStdin}
                            isReady={isReady}
                            isRunning={isRunning}
                            onRun={runCode}
                            onStop={stopExecution}
                            output={output}
                            status={status}
                            failures={failures}
                            resultImages={resultImages}
                            history={history}
                            onClearHistory={() => setHistory(clearHistory())}
                            onRestoreHistory={handleRestoreFromHistory}
                        />
                    )}

                    {mode === 'lessons' && (
                        <LessonView lesson={allLessons[lessonIndex]} />
                    )}

                    {mode === 'playground' && (
                        <section className="panel">
                            <div className="panel-header">
                                <h3 className="panel-title">Песочница</h3>
                            </div>
                            <div className="panel-body">
                                <p>Раздел в разработке.</p>
                            </div>
                        </section>
                    )}
                </main>
            </div>
        </div>
    );
}

export default App;