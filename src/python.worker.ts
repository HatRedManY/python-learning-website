type PyodideInstance = {
    runPythonAsync: (code: string) => Promise<unknown>;
    setStdout: (opts: { write: (buffer: Uint8Array) => number }) => void;
    setStderr: (opts: { write: (buffer: Uint8Array) => number }) => void;
};

const PYODIDE_URL = '/pyodide/';
const decoder = new TextDecoder();

let pyodide: PyodideInstance | null = null;

async function initPyodide() {
    try {
        const mod: {
            loadPyodide: (opts: { indexURL: string }) => Promise<PyodideInstance>;
        } = await import(/* @vite-ignore */ `${PYODIDE_URL}pyodide.mjs`);

        pyodide = await mod.loadPyodide({ indexURL: PYODIDE_URL });

        self.postMessage({ type: 'ready' });
    } catch (err) {
        self.postMessage({
            type: 'error',
            message: err instanceof Error ? err.message : String(err),
        });
    }
}

const pyodideReadyPromise = initPyodide();

type IncomingMessage = { type: 'run'; code: string };

self.onmessage = async (event: MessageEvent<IncomingMessage>) => {
    const { type, code } = event.data;
    if (type !== 'run') return;

    await pyodideReadyPromise;

    if (!pyodide) {
        self.postMessage({
            type: 'result',
            success: false,
            stdout: '',
            stderr: '',
            error: 'Pyodide не загружен. Проверьте консоль браузера.',
        });
        return;
    }

    let stdout = '';
    let stderr = '';

    pyodide.setStdout({
        write: (buffer) => {
            stdout += decoder.decode(buffer);
            return buffer.length;
        },
    });
    pyodide.setStderr({
        write: (buffer) => {
            stderr += decoder.decode(buffer);
            return buffer.length;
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

export { };