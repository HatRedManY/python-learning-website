import type { Task } from '../types';
import sumLoopValidator from './validators/sum-loop.py?raw';

export const tasks: Task[] = [
    {
        id: 'hello-world',
        title: 'Hello, world!',
        description: 'Напишите программу, которая выводит строку Hello, world!',
        starterCode: 'print("Hello, world!")',
        checks: [{ type: 'output', expectedStdout: 'Hello, world!\n', comparison: 'exact' }],
    },
    {
        id: 'sum-loop',
        title: 'Сумма от 1 до 5 через цикл',
        description: 'Используя цикл for, вычислите сумму чисел от 1 до 5 и выведите её.',
        starterCode: 'total = 0\n# ваш цикл\nprint(total)',
        checks: [
            { type: 'ast', requireNodes: ['For'] },
            { type: 'output', expectedStdout: '15\n', comparison: 'trim' },
        ],
        validator: sumLoopValidator,
    },
];