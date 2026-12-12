import { loadPyodide, type PyodideInterface } from 'pyodide';

let pyodide: PyodideInterface;

async function initPyodide() {
    pyodide = await loadPyodide({
        indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/',
    });

    self.postMessage({ type: 'ready' });
}

const pyodideReadyPromise = initPyodide();

type IncomingMessage = {
    type: 'run';
    code: string;
};

self.onmessage = async (event: MessageEvent<IncomingMessage>) => {
    const { type, code } = event.data;

    if (type !== 'run') {
        return;
    }

    await pyodideReadyPromise;

    let stdout = '';
    let stderr = '';

    pyodide.setStdout({
        write: (text: string) => {
            stdout += text;
        },
    });
    pyodide.setStderr({
        write: (text: string) => {
            stderr += text;
        },
    });

    try {
        await pyodide.runPythonAsync(code);

        self.postMessage({
            type: 'result',
            success: true,
            stdout,
            stderr,
        });
    } catch (error) {
        self.postMessage({
            type: 'result',
            success: false,
            stdout,
            stderr,
            error: error instanceof Error ? error.message : String(error),
        });
    }
};