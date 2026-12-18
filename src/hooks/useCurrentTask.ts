import { useEffect, useState } from 'react';
import type { Task, ImageResult } from '../types';
import type { CheckResult } from '../lib/checkTask';
import { loadTaskCode } from '../lib/progress';

export type Status = 'idle' | 'pass' | 'fail';

export function useCurrentTask(task: Task) {
    const [code, setCode] = useState(task.starterCode);
    const [stdin, setStdin] = useState(task.stdin ?? '');
    const [output, setOutput] = useState('');
    const [status, setStatus] = useState<Status>('idle');
    const [failures, setFailures] = useState<CheckResult[]>([]);
    const [resultImages, setResultImages] = useState<ImageResult[]>([]);

    useEffect(() => {
        const saved = loadTaskCode(task.id);
        setCode(saved ?? task.starterCode);
        setStdin(task.stdin ?? '');
        setOutput('');
        setStatus('idle');
        setFailures([]);
        setResultImages([]);
    }, [task.id, task.starterCode, task.stdin]);

    return {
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
    };
}