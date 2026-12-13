import type { Lesson } from '../../types';

export const pillowLesson: Lesson = {
    id: 'pillow-basics',
    title: 'Pillow: Рисуем картинки кодом',
    description: 'Создаём изображение с помощью библиотеки Pillow',
    topic: 'lists',
    blocks: [
        {
            type: 'markdown',
            content: '# Работа с изображениями\n\nPillow позволяет создавать картинки прямо в коде. Создадим красный квадрат 200x200 и оставим его в переменной `image`.'
        },
        {
            type: 'code',
            output: 'image',
            starterCode: 'from PIL import Image\n\n# Создаем картинку\nimage = Image.new("RGB", (200, 200), "red")\n\n# Попробуй поменять цвет на "blue" или размер на (300, 100)',
            caption: 'Переменная image должна содержать PIL.Image'
        }
    ]
};

export const pyplotLesson: Lesson = {
    id: 'pyplot-basics',
    title: 'Pyplot: Первый график',
    description: 'Строим графики с помощью Matplotlib',
    topic: 'loops',
    blocks: [
        {
            type: 'markdown',
            content: '# Графики в Pyplot\n\nМы используем `matplotlib.pyplot`. Тебе не нужно писать `plt.show()`, график появится автоматически под кодом.'
        },
        {
            type: 'code',
            output: 'plot',
            starterCode: 'import matplotlib.pyplot as plt\n\n# Данные для осей X и Y\nx = [1, 2, 3, 4, 5]\ny = [1, 4, 9, 16, 25]\n\nplt.plot(x, y)\nplt.title("Квадраты чисел")',
            caption: 'Построй график через plt.plot()'
        }
    ]
};