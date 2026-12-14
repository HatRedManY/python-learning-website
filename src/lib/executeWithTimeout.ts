export type TimeoutResult<T> =
    | { timedOut: false; value: T }
    | { timedOut: true };

export function executeWithTimeout<T>(
    promise: Promise<T>,
    ms: number,
    onTimeout: () => void,
): Promise<TimeoutResult<T>> {
    return new Promise((resolve, reject) => {
        let settled = false;

        const timer = setTimeout(() => {
            if (settled) return;
            settled = true;
            onTimeout();
            resolve({ timedOut: true });
        }, ms);

        promise.then(
            (value) => {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                resolve({ timedOut: false, value });
            },
            (err) => {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                reject(err);
            },
        );
    });
}