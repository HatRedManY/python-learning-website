import type { Task } from '../types';
import sumLoopValidator from './validators/sum-loop.py?raw';
import defineAddValidator from './validators/define-add.py?raw';
import pillowSizeValidator from './validators/pillow-size.py?raw';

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
        validator: sumLoopValidator,
    },
    {
        id: 'define-add',
        title: 'Функция add',
        description: 'Определите функцию add(a, b), которая возвращает сумму двух чисел.',
        starterCode: 'def add(a, b):\n    # ваш код\n    pass',
        validator: defineAddValidator,
    },
    {
        id: 'sum-from-stdin',
        title: 'Сумма двух чисел из ввода',
        description: 'Считайте два целых числа из стандартного ввода (каждое на новой строке) и выведите их сумму.',
        starterCode: 'a = int(input())\nb = int(input())\nprint(a + b)',
        stdin: '2\n3',
        checks: [{ type: 'output', expectedStdout: '{*}{= int(stdin[0]) + int(stdin[1])}', comparison: 'trim' }],
    },
    {
        id: 'greet-from-stdin',
        title: 'Приветствие из ввода',
        description: 'Считайте имя из стандартного ввода и выведите «Привет, <имя>!».',
        starterCode: 'name = input()\nprint(f"Привет, {name}!")',
        stdin: 'Аня\n',
        checks: [{ type: 'output', expectedStdout: '{*}Привет, {stdin:0}!', comparison: 'trim' }],
    },
    {
        id: 'pillow-size',
        title: 'Размер изображения',
        description: 'Откройте изображение /tmp/input.png с помощью Pillow и выведите в консоль его размер (ширину и высоту).',
        starterCode: 'from PIL import Image\n\n# Откройте изображение\nimg = Image.open("/tmp/input.png")\n# Выведите размер\nprint(img.size)',
        packages: ['pillow'],
        validator: pillowSizeValidator,
    },
];