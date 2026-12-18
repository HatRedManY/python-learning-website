import type { RunRecord } from './history';
import type { Task } from '../types';

type RestoreDeps = {
    record: RunRecord;
    tasks: Task[];
    currentTaskId: string;
    currentTaskIndex: number;
    saveTaskCode: (id: string, code: string) => void;
    onSwitchTask: (index: number) => void;
    onSelectSameTask: () => void;
    onApplyOutput: (stdout: string, passed: boolean, error?: string) => void;
};

export function restoreFromHistory({
    record,
    tasks,
    currentTaskId,
    currentTaskIndex,
    saveTaskCode,
    onSwitchTask,
    onSelectSameTask,
    onApplyOutput,
}: RestoreDeps) {
    const idx = record.taskId
        ? tasks.findIndex((t) => t.id === record.taskId)
        : -1;

    if (idx !== -1 && idx !== currentTaskIndex) {
        saveTaskCode(record.taskId!, record.code);
        onSwitchTask(idx);
        return;
    }

    saveTaskCode(currentTaskId, record.code);
    onSelectSameTask();
    onApplyOutput(
        record.stdout || record.error || '(нет вывода)',
        record.passed ?? false,
        record.error,
    );
}