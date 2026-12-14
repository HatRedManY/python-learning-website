import { afterEach, describe, expect, it, vi } from 'vitest';
import { executeWithTimeout } from './executeWithTimeout';

afterEach(() => {
    vi.useRealTimers();
});

describe('executeWithTimeout', () => {
    it('останавливает бесконечный цикл по таймауту', async () => {
        vi.useFakeTimers();

        const neverEnding = new Promise<string>(() => {
            // имитация while True: pass — промис никогда не завершится
        });
        const onTimeout = vi.fn();

        const promise = executeWithTimeout(neverEnding, 5000, onTimeout);

        vi.advanceTimersByTime(5000);
        const result = await promise;

        expect(result.timedOut).toBe(true);
        expect(onTimeout).toHaveBeenCalledTimes(1);
    });

    it('возвращает результат, если код завершился вовремя', async () => {
        vi.useFakeTimers();

        let resolveTask!: (v: string) => void;
        const task = new Promise<string>((res) => {
            resolveTask = res;
        });
        const onTimeout = vi.fn();

        const promise = executeWithTimeout(task, 5000, onTimeout);

        resolveTask('ok');
        await Promise.resolve();

        const result = await promise;

        expect(result).toEqual({ timedOut: false, value: 'ok' });
        expect(onTimeout).not.toHaveBeenCalled();
    });

    it('не вызывает onTimeout после успешного завершения', async () => {
        vi.useFakeTimers();

        const task = Promise.resolve('fast');
        const onTimeout = vi.fn();

        const promise = executeWithTimeout(task, 5000, onTimeout);
        const result = await promise;

        vi.advanceTimersByTime(10000);

        expect(result).toEqual({ timedOut: false, value: 'fast' });
        expect(onTimeout).not.toHaveBeenCalled();
    });

    it('пробрасывает ошибку промиса', async () => {
        const task = Promise.reject(new Error('boom'));
        const onTimeout = vi.fn();

        await expect(executeWithTimeout(task, 5000, onTimeout)).rejects.toThrow('boom');
        expect(onTimeout).not.toHaveBeenCalled();
    });
});