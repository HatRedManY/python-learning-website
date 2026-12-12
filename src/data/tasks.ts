import type { Task } from '../types';

export const tasks: Task[] = [
    {
        id: 'hello-world',
        title: 'Hello, world!',
        description: 'Напишите программу, которая выводит строку Hello, world!',
        starterCode: 'print("Hello, world!")',
        expectedStdout: 'Hello, world!\n',
        comparison: 'exact',
    },
    {
        id: 'sum-two-numbers',
        title: 'Сумма двух чисел',
        description: 'Выведите сумму чисел 2 и 3.',
        starterCode: 'a = 2\nb = 3\nprint(a + b)',
        expectedStdout: '5\n',
        comparison: 'trim',
    },
];

export function getTaskById(id: string): Task | undefined {
    return tasks.find((t) => t.id === id);
}