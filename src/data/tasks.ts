import type { Task } from '../types';
import sumLoopValidator from './validators/sum-loop.py?raw';
import defineAddValidator from './validators/define-add.py?raw';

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
    {
        id: 'define-add',
        title: 'Функция add',
        description: 'Определите функцию add(a, b), которая возвращает сумму двух чисел.',
        starterCode: 'def add(a, b):\n    # ваш код\n    pass',
        checks: [
            {
                type: 'function',
                functionName: 'add',
                cases: [
                    { args: [1, 2], expected: 3 },
                    { args: [0, 0], expected: 0 },
                    { args: [-5, 5], expected: 0 },
                ],
            },
        ],
        validator: defineAddValidator,
    },
];