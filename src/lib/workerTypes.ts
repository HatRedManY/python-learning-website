import type { CustomVerdict, ImageResult } from '../types';
import type { PythonCheckResults } from './checkTask';

export type WorkerMessage =
    | { type: 'ready' }
    | { type: 'error'; message: string }
    | {
        type: 'result';
        success: boolean;
        stdout: string;
        stderr: string;
        error?: string;
        pyResults: PythonCheckResults;
        customVerdict?: CustomVerdict | null;
        images?: ImageResult[];
    };

export type WorkerResultMessage = Extract<WorkerMessage, { type: 'result' }>;