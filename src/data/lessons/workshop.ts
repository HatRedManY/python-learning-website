import type { Lesson } from '../../types';

const intro = `
# Практикум: строки, циклы и функции

В этом уроке мы соберём пять небольших, но полезных программ.
Ты можешь менять код в каждом блоке и нажимать **«Запустить»**, чтобы сразу видеть результат.

> 💡 **Совет:** в браузере мы используем заранее заданные переменные вместо \`input()\`, чтобы код запускался мгновенно. Ты можешь менять значения этих переменных прямо в редакторе.
`;

const task1Md = `
## 1. Преобразование строки в список чисел

**Задача:** взять строку, разбить её по пробелам и собрать в список только те элементы, которые являются цифрами.

**Как это работает:**
1. \`split()\` разбивает строку по пробелам в список строк.
2. \`isdigit()\` проверяет, состоит ли строка только из цифр.
3. \`int()\` превращает строку в число, а \`append()\` добавляет его в список.
`;

const task1Code = `
# Попробуй изменить строку ниже
string_raw = "12 34 a 56 b 78"

print('Преобразование строки в список чисел')

list_numbers = []
string = string_raw.split()

print('Результат:')
for symbol in string:
    if symbol.isdigit():
        list_numbers.append(int(symbol))

print(list_numbers)
`.trim();

const task2Md = `
## 2. Подсчёт уникальных символов

**Задача:** посчитать, сколько раз встречается каждый символ в строке.

**Как это работает:**
1. Создаём пустой словарь \`symbols_count\`.
2. Метод \`count()\` считает, сколько раз символ встречается в строке.
3. В конце \`len(symbols_count)\` покажет количество уникальных символов (ключей в словаре).
`;

const task2Code = `
# Попробуй изменить строку
string = "abracadabra"

print('Подсчёт уникальных символов')
symbols_count = {}

for symbol in string:
    symbols_count[symbol] = string.count(symbol)

print('Результат:')
for symbol in symbols_count.keys():
    count = symbols_count[symbol]
    print("'", symbol, "': ", count, sep='')

print("Кол-во уникальных символов:", len(symbols_count))
`.trim();

const task3Md = `
## 3. Преобразование числа

**Задача:** брать последнюю цифру числа, умножать на неё само число (без последней цифры), округлять и повторять, пока последняя цифра не станет нулём.

**Как это работает:**
- \`str(float(число))\` превращает число в строку (например, \`12.4\`).
- \`number[:-1]\` отрезает последний символ.
- Цикл \`while\` работает, пока последняя цифра не равна нулю.
`;

const task3Code = `
# Попробуй изменить число
number_input = "12.4"

print('Преобразование числа')
number = str(float(number_input))

length = len(number) - 1
last_digit = int(number[length])

print('Ход преобразования:')
while last_digit != 0:
    # Отрезаем последний символ и умножаем
    number = float(number[:-1]) * last_digit
    # Округляем до исходного количества знаков
    number = round(number, length)
    number = str(number)
    length = len(number) - 1
    last_digit = int(number[length])
    print(number)
`.trim();

const task4Md = `
## 4. Возвращение строки без знаков пунктуации

**Задача:** написать функцию, которая удаляет из строки все знаки препинания.

**Как это работает:**
- Создаём кортеж \`list_punctuation\` с ненужными символами.
- Проходим по каждому символу строки.
- Если символа нет в кортеже — добавляем его в результат.
`;

const task4Code = `
# Попробуй изменить строку
string = "Привет, мир! Как дела?"

def transformation(line):
    list_punctuation = (',', '.', '!', '?', '"', '-', ':', ';')
    string_return = ''
    
    for symbol in line:
        if symbol not in list_punctuation:
            string_return += symbol

    return string_return

print('Возвращение строки без знаков пунктуации')
print('Результат:')
print(transformation(line=string))
`.trim();

const task5Md = `
## 5. Работа с двумерным списком

**Задача:** посчитать сумму квадратов всех элементов в двумерном списке (матрице).

**Как это работает:**
- Внешний цикл \`for i in list_of_numbers\` перебирает строки.
- Внутренний цикл \`for j in i\` перебирает числа в каждой строке.
- \`j ** 2\` возводит число в квадрат, \`result += ...\` накапливает сумму.
`;

const task5Code = `
# Попробуй изменить двумерный список
list_of_numbers = [
    [1.5, 2.0],
    [3.1, 4.0]
]

def calculation(matrix):
    result = 0
    for row in matrix:
        print("Строка:", row)
        for number in row:
            result += number ** 2
    return result

print('Работа с двумерным списком')
print('Результат:')
print(calculation(list_of_numbers))
`.trim();

export const workshopLesson: Lesson = {
    id: 'workshop-strings-loops',
    title: 'Практикум: строки и циклы',
    description: 'Пять интерактивных задач на работу со строками, словарями и списками',
    topic: 'strings',
    blocks: [
        { type: 'markdown', content: intro },

        { type: 'markdown', content: task1Md },
        { type: 'code', starterCode: task1Code, output: 'stdout' },

        { type: 'markdown', content: task2Md },
        { type: 'code', starterCode: task2Code, output: 'stdout' },

        { type: 'markdown', content: task3Md },
        { type: 'code', starterCode: task3Code, output: 'stdout' },

        { type: 'markdown', content: task4Md },
        { type: 'code', starterCode: task4Code, output: 'stdout' },

        { type: 'markdown', content: task5Md },
        { type: 'code', starterCode: task5Code, output: 'stdout' },
    ],
};