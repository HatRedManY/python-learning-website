import type { Task } from '../types';
import sumLoopValidator from './validators/sum-loop.py?raw';
import defineAddValidator from './validators/define-add.py?raw';
import pillowSizeValidator from './validators/pillow-size.py?raw';
import pillowMirrorValidator from './validators/pillow-mirror.py?raw';
import pillowInvertValidator from './validators/pillow-invert.py?raw';
import numpyReshapeValidator from './validators/numpy-reshape.py?raw';
import numpyOpsValidator from './validators/numpy-operations.py?raw';
import numpyTransformValidator from './validators/numpy-transform.py?raw';
import scalesValidator from './validators/scales-classes.py?raw';
import numberTransformValidator from './validators/number-transform.py?raw';
import stringPunctuationValidator from './validators/string-punctuation.py?raw';
import matrixSumSquaresValidator from './validators/matrix-sum-squares.py?raw';
import pyplotLineValidator from './validators/pyplot-line.py?raw';
import pyplotBarValidator from './validators/pyplot-bar.py?raw';
import pyplotScatterValidator from './validators/pyplot-scatter.py?raw';
import pyplotSubplotsValidator from './validators/pyplot-subplots.py?raw';
import fileWriteNValidator from './validators/file-write-n.py?raw';
import fileContainsValidator from './validators/file-contains.py?raw';
import fileTransformWordsValidator from './validators/file-transform-words.py?raw';
import scalesCliValidator from './validators/scales-classes-cli.py?raw';
import pyqtInputButtonValidator from './validators/pyqt-input-button.py?raw';
import pyqtControlsValidator from './validators/pyqt-controls.py?raw';
import pyqtMessageBoxValidator from './validators/pyqt-messagebox.py?raw';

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
        sampleImage: '/samples/input.png',
        validator: pillowSizeValidator,
    },
    {
        id: 'pillow-mirror',
        title: 'Отражение изображения',
        description: 'Откройте /tmp/input.png, отразите его слева направо и сохраните результат в /tmp/result.png.',
        starterCode: 'from PIL import Image, ImageOps\n\nimg = Image.open("/tmp/input.png")\n# Отразите изображение\nresult = ImageOps.mirror(img)\nresult.save("/tmp/result.png")',
        packages: ['pillow'],
        sampleImage: '/samples/input.png',
        validator: pillowMirrorValidator,
    },
    {
        id: 'pillow-invert',
        title: 'Негатив изображения',
        description: 'Откройте /tmp/input.png, сделайте негатив изображения и сохраните результат в /tmp/result.png.',
        starterCode: 'from PIL import Image, ImageOps\n\nimg = Image.open("/tmp/input.png")\n# Сделайте негатив\nresult = ImageOps.invert(img.convert("RGB"))\nresult.save("/tmp/result.png")',
        packages: ['pillow'],
        sampleImage: '/samples/input.png',
        validator: pillowInvertValidator,
    },
    {
        id: 'numpy-reshape',
        title: 'Массив 10x10',
        description: 'Создайте массив из 100 случайных чисел с помощью numpy, преобразуйте его форму в 10x10 и выведите.',
        starterCode: 'import numpy as np\n\n# Создайте массив и преобразуйте форму\nA = np.random.randint(1, 100, 100).reshape(10, 10)\nprint(A)',
        packages: ['numpy'],
        validator: numpyReshapeValidator,
    },
    {
        id: 'numpy-operations',
        title: 'Операции с массивами',
        description: 'Создайте два двумерных массива A и B, заполните случайными числами от 1 до 100. Выведите A+B, A-B, A**2, A-100.',
        starterCode: 'import numpy as np\n\n# Создайте массивы A и B\nA = np.random.randint(1, 101, (5, 5))\nB = np.random.randint(1, 101, (5, 5))\n# Выведите результаты\nprint(A + B)\nprint(A - B)\nprint(A ** 2)\nprint(A - 100)',
        packages: ['numpy'],
        validator: numpyOpsValidator,
    },
    {
        id: 'numpy-transform',
        title: 'Преобразования массива',
        description: 'Создайте двумерный массив A из 100 случайных чисел. Выполните транспонирование, сортировку по строкам и по столбцам, используя методы numpy.',
        starterCode: 'import numpy as np\n\nA = np.random.randint(1, 100, (10, 10))\n# Транспонирование\nprint(A.T)\n# Сортировка по строкам\nprint(np.sort(A, axis=1))\n# Сортировка по столбцам\nprint(np.sort(A, axis=0))',
        packages: ['numpy'],
        validator: numpyTransformValidator,
    },
    {
        id: 'scales-classes',
        title: 'Весы, Гиря и Предмет',
        description:
            'Создайте классы «Весы», «Гиря» и «Предмет». Гиря принимает вес в конструкторе, Предмет получает случайный вес от 1 до 100. Весы хранят список гирь и экземпляр Предмета. Реализуйте консольный интерфейс добавления/удаления гирь; при совпадении суммарного веса гирь с весом Предмета выведите вес Предмета и завершите программу.',
        starterCode: `import random

class Гиря:
    def __init__(self, weight):
        self.weight = weight

class Предмет:
    def __init__(self):
        self.weight = random.randint(1, 100)

class Весы:
    def __init__(self):
        self.weights = []
        self.item = Предмет()

    def total_weight(self):
        return sum(w.weight for w in self.weights)

scales = Весы()

while True:
    if scales.total_weight() == scales.item.weight:
        print(scales.item.weight)
        break

    try:
        cmd = input("Введите вес гири (+ добавить, - убрать): ")
    except EOFError:
        break

    val = int(cmd)
    if val > 0:
        scales.weights.append(Гиря(val))
    elif val < 0:
        target = abs(val)
        for i, w in enumerate(scales.weights):
            if w.weight == target:
                scales.weights.pop(i)
                break
`,
        stdin: Array(100).fill('1').join('\n') + '\n',
        validator: scalesValidator,
    },
    {
        id: 'string-to-numbers-list',
        title: 'Строка в список чисел',
        description:
            'Считайте строку из stdin, разбейте её по пробелам, оставьте только токены, состоящие только из цифр, и выведите список целых чисел.',
        starterCode: `string = input().split()
list_numbers = []
# пройдите по string и добавьте в list_numbers только цифровые токены
print(list_numbers)`,
        stdin: '12 34 a 56 b 78\n',
        checks: [
            {
                type: 'output',
                expectedStdout: '{= [int(x) for x in stdin[0].split() if x.isdigit()]}',
                comparison: 'trim',
            },
        ],
    },
    {
        id: 'unique-chars-dict',
        title: 'Подсчёт уникальных символов',
        description:
            'Считайте строку. Посчитайте, сколько раз встречается каждый символ, и выведите словарь {символ: количество} в порядке первого появления символов.',
        starterCode: `string = input()
# посчитайте количество каждого символа и выведите словарь
print({})`,
        stdin: 'abracadabra\n',
        checks: [
            {
                type: 'output',
                expectedStdout:
                    '{= dict((ch, stdin[0].count(ch)) for ch in dict.fromkeys(stdin[0]))}',
                comparison: 'trim',
            },
        ],
    },
    {
        id: 'number-transform',
        title: 'Преобразование числа',
        description:
            'Считайте вещественное число. В цикле while берите последнюю цифру числа, умножайте число без последней цифры на эту цифру, округляйте результат до количества знаков после запятой, равного длине строки числа минус один, и продолжайте, пока последняя цифра не станет нулём. Выведите каждое новое число на новой строке.',
        starterCode: `number = str(float(input()))
length = len(number) - 1
last_digit = int(number[length])

# TODO: реализуйте цикл while и преобразование
`,
        stdin: '12.4\n',
        validator: numberTransformValidator,
    },
    {
        id: 'string-without-punctuation',
        title: 'Строка без знаков пунктуации',
        description:
            'Определите функцию transformation(line), которая возвращает строку без символов из набора: , . ! ? " - : ; . Считайте строку из stdin и выведите результат работы функции.',
        starterCode: `def transformation(line):
    # верните строку без знаков пунктуации
    return line

string = input()
print(transformation(line=string))`,
        stdin: 'Привет, мир! Как дела?\n',
        validator: stringPunctuationValidator,
    },
    {
        id: 'matrix-sum-squares',
        title: 'Сумма квадратов матрицы',
        description:
            'Считайте количество строк и столбцов, затем элементы матрицы (по одному числу на строку). Выведите сумму квадратов всех элементов.',
        starterCode: `rows = int(input())
cols = int(input())
matrix = []
for _ in range(rows):
    row = []
    for _ in range(cols):
        row.append(float(input()))
    matrix.append(row)

# вычислите сумму квадратов элементов и выведите её`,
        stdin: '2\n2\n1\n2\n3\n4\n',
        validator: matrixSumSquaresValidator,
    },
    {
        id: 'pyplot-line',
        title: 'График функции',
        description:
            'Постройте линейный график функции y = x² для x от -5 до 5 с помощью matplotlib.pyplot. Добавьте заголовок и подписи осей.',
        starterCode: `import matplotlib.pyplot as plt

x = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]
y = [v ** 2 for v in x]

# Постройте график, добавьте заголовок и подписи осей
plt.plot(x, y)
plt.title("График y = x^2")
plt.xlabel("x")
plt.ylabel("y")
plt.grid(True)
`,
        packages: ['matplotlib'],
        validator: pyplotLineValidator,
    },
    {
        id: 'pyplot-bar',
        title: 'Столбчатая диаграмма',
        description:
            'Постройте столбчатую диаграмму продаж по месяцам (Янв, Фев, Мар, Апр, Май) с помощью plt.bar(). Добавьте заголовок и подписи осей.',
        starterCode: `import matplotlib.pyplot as plt

months = ['Янв', 'Фев', 'Мар', 'Апр', 'Май']
sales = [120, 150, 170, 140, 200]

# Постройте столбчатую диаграмму
plt.bar(months, sales)
plt.title("Продажи по месяцам")
plt.xlabel("Месяц")
plt.ylabel("Продажи")
`,
        packages: ['matplotlib'],
        validator: pyplotBarValidator,
    },
    {
        id: 'pyplot-scatter',
        title: 'Диаграмма рассеяния',
        description:
            'Постройте диаграмму рассеяния (scatter) для заданных пар (x, y), добавьте заголовок и включите сетку.',
        starterCode: `import matplotlib.pyplot as plt

x = [1, 2, 3, 4, 5, 6, 7, 8]
y = [2, 5, 3, 8, 7, 9, 11, 14]

# Постройте scatter-график, добавьте заголовок и сетку
plt.scatter(x, y)
plt.title("Диаграмма рассеяния")
plt.xlabel("x")
plt.ylabel("y")
plt.grid(True)
`,
        packages: ['matplotlib'],
        validator: pyplotScatterValidator,
    },
    {
        id: 'pyplot-subplots',
        title: 'Два графика на одном рисунке',
        description:
            'Создайте один рисунок с двумя областями (например, plt.subplots(1, 2)): слева постройте график sin(x), справа — cos(x) на отрезке от 0 до 6.28.',
        starterCode: `import math
import matplotlib.pyplot as plt

x = [i * 0.5 for i in range(13)]
y_sin = [math.sin(v) for v in x]
y_cos = [math.cos(v) for v in x]

fig, axes = plt.subplots(1, 2, figsize=(8, 3))
axes[0].plot(x, y_sin)
axes[0].set_title("sin(x)")
axes[1].plot(x, y_cos)
axes[1].set_title("cos(x)")
`,
        packages: ['matplotlib'],
        validator: pyplotSubplotsValidator,
    },
    {
        id: 'file-write-n',
        title: 'Записать в файл строку N раз',
        description:
            'Считайте строку и число N, затем запишите строку N раз в файл text_file.txt в режиме добавления.',
        starterCode: `string = input('Введите строку: ') + '\\n'
number = int(input('Введите число: '))
with open('text_file.txt', 'a') as file:
    for i in range(number):
        file.write(string)`,
        stdin: 'Привет\n3\n',
        sampleFiles: { 'text_file.txt': '' },
        validator: fileWriteNValidator,
    },
    {
        id: 'file-contains',
        title: 'Проверить на вхождение строки',
        description:
            'Считайте строку и проверьте, входит ли она в файл text_file.txt. Выведите «Вхождение есть» или «Вхождение нет».',
        starterCode: `string = input('Введите строку: ')
with open('text_file.txt', 'r') as file:
    if file.read().find(string) == -1:
        print('Вхождение нет')
    else:
        print('Вхождение есть')`,
        stdin: 'python\n',
        sampleFiles: { 'text_file.txt': 'hello world\npython\n' },
        validator: fileContainsValidator,
    },
    {
        id: 'file-transform-words',
        title: 'Изменение текста в файле',
        description:
            'Прочитайте text_file2.txt, преобразуйте каждое слово (первый и последний символы остаются на месте, внутренние символы переставляются зеркально) и запишите результат в text_file3.txt вместе с разделителями.',
        starterCode: `print('Изменение текста')
word = ''
new_word = ''
with open('text_file2.txt', 'r') as orig_file:
    with open('text_file3.txt', 'w') as new_file:
        for symbol_file in orig_file.read():
            if symbol_file.isalpha():
                word += symbol_file
            else:
                left_char_index = 0
                right_char_index = len(word) - 1
                for symbol_word in range(len(word)):
                    if left_char_index == 0 or left_char_index == len(word) - 1:
                        new_word += word[left_char_index]
                    else:
                        new_word += word[right_char_index]
                    left_char_index += 1
                    right_char_index -= 1
                new_file.write(new_word + symbol_file)
                new_word = ''
                word = ''`,
        sampleFiles: { 'text_file2.txt': 'hello, world! python\n' },
        validator: fileTransformWordsValidator,
    },
    {
        id: 'scales-classes-cli',
        title: 'Весы, Гиря и Предмет',
        description:
            'Реализуйте классы Weight, Item и Scales и консольный интерфейс добавления/удаления гирь. При совпадении суммарного веса гирь и веса Предмета выведите вес и завершите программу.',
        starterCode: `import random

class Weight:
    def __init__(self, mass):
        self.mass = mass
    def get_mass(self):
        return self.mass
    def __repr__(self):
        return str(self.mass)

class Item:
    def __init__(self):
        self.mass = random.randrange(1, 100)
    def get_mass(self):
        return self.mass
    def __repr__(self):
        return str(self.mass)

class Scales:
    def __init__(self):
        self.weights = []
        self.item = Item()
    def add_weight(self, weight_mass):
        self.weights.append(Weight(weight_mass))
    def del_weight(self, index):
        if index < len(self.weights):
            self.weights.pop(index)
        else:
            print("Введён некорректный индекс\\n")
    def check_is_equal(self):
        sum_weights = sum(i.get_mass() for i in self.weights)
        print("Текущие гири:")
        for i in range(len(self.weights)):
            print(i, ": ", self.weights[i], " кг", sep="")
        if sum_weights > self.item.get_mass():
            print("Суммарный вес гирь больше веса предмета\\n")
        elif sum_weights < self.item.get_mass():
            print("Суммарный вес гирь меньше веса предмета\\n")
        else:
            print("Вы нашли вес предмета!\\nПредмет весит", self.item.get_mass(), "кг\\n")
            exit(0)

scales = Scales()
while True:
    command = input("[1] - добавить гирю\\n[2] - удалить гирю\\n")
    if command.isdigit():
        command = int(command)
        if command == 1:
            input_weight = input("Введите следующий вес гири: 1, 2, 5, 10, 20 или 50 кг\\n")
            if input_weight.isdigit():
                input_weight = int(input_weight)
                if input_weight in (1, 2, 5, 10, 20, 50):
                    scales.add_weight(input_weight)
                else:
                    print("Введён некорректный вес гири\\n")
            else:
                print("Введён некорректный тип данных\\n")
        elif command == 2:
            input_index = input("Введите индекс гири для удаления\\n")
            if input_index.isdigit():
                scales.del_weight(int(input_index))
            else:
                print("Введён некорректный тип данных\\n")
        else:
            print("Введёна некорректная комманда\\n")
    else:
        print("Введён некорректный тип данных\\n")
    scales.check_is_equal()`,
        stdin: (() => {
            const parts: string[] = [];
            for (let i = 0; i < 99; i++) {
                parts.push('1', '1');
            }
            return parts.join('\n') + '\n';
        })(),
        validator: scalesCliValidator,
    },
    {
        id: 'pyqt-input-button',
        title: 'PyQt6: поле ввода и кнопка',
        description:
            'Создайте окно с QLineEdit, QPushButton и QLabel. По нажатию кнопки текст метки должен заменяться на текст из поля ввода.',
        starterCode: `from PyQt6.QtWidgets import QApplication, QMainWindow, QVBoxLayout, QWidget, QPushButton, QLabel, QLineEdit
import sys

class MainWindow(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Приложение")
        self.label = QLabel("Текстовое поле")
        self.input = QLineEdit("Поле для ввода")
        self.button = QPushButton("Кнопка")
        self.button.clicked.connect(self.button_clicked)
        layout = QVBoxLayout()
        layout.addWidget(self.button)
        layout.addWidget(self.input)
        layout.addWidget(self.label)
        container = QWidget()
        container.setLayout(layout)
        self.setCentralWidget(container)

    def button_clicked(self):
        self.label.setText(self.input.text())

app = QApplication(sys.argv)
window = MainWindow()
window.show()
app.exec()`,
        packages: ['pyqt6-stub'],
        validator: pyqtInputButtonValidator,
    },
    {
        id: 'pyqt-messagebox',
        title: 'PyQt6: диалоговое окно QMessageBox',
        description:
            'По нажатию кнопки открывайте QMessageBox с вариантами Yes, No, Ignore, Ok. В зависимости от выбора выводите в QLabel «Да», «Нет», «OK» или «Игнор =(».',
        starterCode: `from PyQt6.QtWidgets import QApplication, QMainWindow, QVBoxLayout, QWidget, QPushButton, QLabel, QMessageBox
import sys

class MainWindow(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Приложение")
        self.label = QLabel()
        self.button = QPushButton("Кнопка")
        self.button.clicked.connect(self.button_clicked)
        layout = QVBoxLayout()
        layout.addWidget(self.button)
        layout.addWidget(self.label)
        container = QWidget()
        container.setLayout(layout)
        self.setCentralWidget(container)

    def button_clicked(self):
        message_box = QMessageBox(self)
        message_box.setWindowTitle("Диалог")
        message_box.setText("СБРОСИТЬ БОМБЫ НА АМЕРИКУ???")
        message_box.setStandardButtons(
            QMessageBox.StandardButton.Yes
            | QMessageBox.StandardButton.No
            | QMessageBox.StandardButton.Ignore
            | QMessageBox.StandardButton.Ok
        )
        button = message_box.exec()
        if button == QMessageBox.StandardButton.Yes:
            self.label.setText("Да")
        elif button == QMessageBox.StandardButton.No:
            self.label.setText("Нет")
        elif button == QMessageBox.StandardButton.Ok:
            self.label.setText("OK")
        else:
            self.label.setText("Игнор =(")
        message_box.show()

app = QApplication(sys.argv)
window = MainWindow()
window.show()
app.exec()`,
        packages: ['pyqt6-stub'],
        validator: pyqtMessageBoxValidator,
    },
    {
        id: 'pyqt-controls',
        title: 'PyQt6: чекбокс, радиокнопка и слайдер',
        description:
            'Создайте окно с QCheckBox, QRadioButton и QSlider. При изменении любого из элементов печатайте в консоль его состояние или значение.',
        starterCode: `from PyQt6.QtWidgets import QApplication, QMainWindow, QVBoxLayout, QWidget, QCheckBox, QRadioButton, QSlider
import sys

class MainWindow(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Приложение")
        self.check = QCheckBox("Галочка")
        self.radio = QRadioButton("Кругляшок")
        self.slider = QSlider()
        self.check.stateChanged.connect(self.state)
        self.radio.toggled.connect(self.state)
        self.slider.valueChanged.connect(self.state)
        layout = QVBoxLayout()
        layout.addWidget(self.check)
        layout.addWidget(self.radio)
        layout.addWidget(self.slider)
        container = QWidget()
        container.setLayout(layout)
        self.setCentralWidget(container)

    def state(self):
        state = self.sender()
        if state == self.check:
            print("Галочка нажата -", state.isChecked())
        elif state == self.radio:
            print("Круглящок нажат -", state.isChecked())
        elif state == self.slider:
            print("Положение слайдера -", state.value())

app = QApplication(sys.argv)
window = MainWindow()
window.show()
app.exec()`,
        packages: ['pyqt6-stub'],
        validator: pyqtControlsValidator,
    },
];