import type { Lesson } from '../../types';

const markdown = (...lines: string[]) => ({
    type: 'markdown' as const,
    content: lines.join('\n'),
});

export const classesLesson: Lesson = {
    id: 'classes-basics',
    title: 'Объектно-ориентированное программирование: классы',
    description:
        'Разбираемся в классах, объектах, атрибутах и методах на примере предметов и весов.',
    topic: 'functions',
    blocks: [
        markdown(
            '# Объектно-ориентированное программирование',
            '',
            'До этого момента мы в основном работали с отдельными переменными, списками, словарями и функциями. Но по мере роста программы становится сложнее хранить связанные данные и операции отдельно друг от друга.',
            '',
            'Объектно-ориентированное программирование (ООП) предлагает объединять данные и функции, которые работают с этими данными, в единые сущности — объекты.',
            '',
            'Например, у автомобиля есть марка, цвет и скорость. Кроме того, автомобиль может ускоряться и тормозить. В ООП данные описывают состояние объекта, а методы — его поведение.',
            '',
            '## 1. Что такое класс и объект',
            '',
            '**Класс** — описание того, какие данные и действия будут доступны объектам определённого типа.',
            '',
            '**Объект** — конкретный экземпляр класса.',
            '',
            'Если класс описывает автомобиль вообще, то объект может представлять конкретный красный автомобиль определённой марки.',
            '',
            'Класс создаётся с помощью ключевого слова `class`.',
            '',
            '`my_car` — объект класса `Car`. Скобки вызывают создание нового экземпляра.'
        ),
        {
            type: 'code',
            output: 'stdout',
            caption: 'Простейший класс и создание объекта',
            starterCode: `class Car:
    pass

my_car = Car()
print(my_car)`,
        },
        markdown(
            '',
            '## 2. Атрибуты объекта',
            '',
            'Атрибуты хранят данные, относящиеся к объекту. Например, у автомобиля могут быть атрибуты `brand`, `color` и `speed`.',
            '',
            'Метод `__init__()` вызывается автоматически при создании объекта. Его часто называют конструктором.',
            '',
            'Параметр `self` — ссылка на экземпляр, для которого выполняется метод. Именно через `self` мы обращаемся к атрибутам конкретного объекта.',
            '',
            'У двух объектов одного класса могут быть разные значения атрибутов.'
        ),
        {
            type: 'code',
            output: 'stdout',
            caption: 'Атрибуты объекта и конструктор __init__',
            starterCode: `class Car:
    def __init__(self, brand, color):
        self.brand = brand
        self.color = color
        self.speed = 0

car = Car("Volvo", "blue")

print(car.brand)
print(car.color)
print(car.speed)`,
        },
        {
            type: 'code',
            output: 'stdout',
            caption: 'Разные значения атрибутов у разных объектов',
            starterCode: `class Car:
    def __init__(self, brand, color):
        self.brand = brand
        self.color = color

first = Car("Volvo", "blue")
second = Car("Toyota", "red")

print(first.color)
print(second.color)`,
        },
        markdown(
            '',
            '## 3. Методы',
            '',
            'Метод — это функция, определённая внутри класса. Обычно он описывает действие, которое может выполнять объект.',
            '',
            'Методы могут принимать дополнительные параметры, возвращать значения и изменять состояние объекта.'
        ),
        {
            type: 'code',
            output: 'stdout',
            caption: 'Класс, атрибуты, конструктор и методы',
            starterCode: `class Car:
    def __init__(self, brand, color):
        self.brand = brand
        self.color = color
        self.speed = 0

    def accelerate(self, value):
        self.speed += value

    def brake(self, value):
        self.speed = max(0, self.speed - value)

car = Car("Volvo", "blue")
car.accelerate(40)
car.brake(15)

print("Марка:", car.brand)
print("Цвет:", car.color)
print("Скорость:", car.speed)`,
        },
        markdown(
            '',
            '## 4. Представление объектов',
            '',
            'Метод `__repr__()` позволяет задать строковое представление объекта, удобное для разработчика. Метод `__str__()` обычно предназначен для более понятного отображения пользователю.',
            '',
            'Когда Python выводит объект через `print()`, он в обычной ситуации использует `__str__()`, а если этот метод не определён — обращается к `__repr__()`.'
        ),
        {
            type: 'code',
            output: 'stdout',
            caption: 'Метод __repr__ для класса Weight',
            starterCode: `class Weight:
    def __init__(self, mass):
        self.mass = mass

    def __repr__(self):
        return f"Weight({self.mass})"

weight = Weight(5)
print(weight)`,
        },
        markdown(
            '',
            '## 5. Связь между объектами',
            '',
            'Объекты могут содержать другие объекты. Такой подход называется композицией.',
            '',
            'Например, весы могут хранить список гирь и ссылку на предмет, массу которого нужно определить.',
            '',
            'Здесь объект `Scales` содержит список `weights` и отдельный объект `Item`. Благодаря этому вся логика работы с весами может находиться внутри одного класса.'
        ),
        {
            type: 'code',
            output: 'stdout',
            caption: 'Композиция: Scales содержит Item',
            starterCode: `class Item:
    def __init__(self, mass):
        self.mass = mass

class Scales:
    def __init__(self):
        self.weights = []
        self.item = Item(15)

scales = Scales()
print(scales.item.mass)`,
        },
        markdown(
            '',
            '## 6. Пример: электронные весы',
            '',
            'Разберём небольшую модель.',
            '',
            'В программе будут три класса:',
            '',
            '- `Weight` описывает гирю с определённой массой.',
            '- `Item` описывает предмет, массу которого необходимо определить.',
            '- `Scales` хранит добавленные гири и сравнивает их суммарную массу с массой предмета.',
            '',
            'Суммарную массу гирь можно вычислить с помощью `sum()` и генератора: `total = sum(weight.get_mass() for weight in weights)`.',
            '',
            'После вычисления суммы возможны три ситуации: суммарная масса меньше массы предмета, больше неё или равна ей.',
            '',
            'В последнем случае задача считается решённой.'
        ),
        {
            type: 'code',
            output: 'stdout',
            caption: 'Модель весов, гирь и предмета',
            starterCode: `import random

class Weight:
    def __init__(self, mass):
        self.mass = mass

    def get_mass(self):
        return self.mass

    def __repr__(self):
        return f"{self.mass} кг"


class Item:
    def __init__(self):
        self.mass = random.randrange(1, 100)

    def get_mass(self):
        return self.mass


class Scales:
    def __init__(self):
        self.weights = []
        self.item = Item()

    def add_weight(self, mass):
        self.weights.append(Weight(mass))

    def del_weight(self, index):
        if 0 <= index < len(self.weights):
            self.weights.pop(index)

    def total_weight(self):
        return sum(weight.get_mass() for weight in self.weights)

    def check_is_equal(self):
        total = self.total_weight()
        target = self.item.get_mass()

        print("Суммарная масса гирь:", total)
        print("Масса предмета:", target)

        if total == target:
            print("Весы уравновешены!")
        elif total < target:
            print("Масса гирь меньше массы предмета.")
        else:
            print("Масса гирь больше массы предмета.")


scales = Scales()
scales.item.mass = 15

scales.add_weight(5)
scales.add_weight(10)

scales.check_is_equal()`,
        },
        markdown(
            '',
            '## 7. Практические рекомендации',
            '',
            'При проектировании собственных классов полезно придерживаться нескольких правил:',
            '',
            '- Один класс должен описывать одну понятную сущность.',
            '- Атрибуты должны хранить состояние объекта.',
            '- Методы должны выполнять действия, связанные с этим состоянием.',
            '- Повторяющуюся логику лучше выносить в отдельные методы.',
            '- Не стоит помещать всю программу в один огромный класс.',
            '',
            '## Итоги',
            '',
            'Класс задаёт структуру и поведение объектов. Объект хранит собственные данные, а методы позволяют работать с этими данными.',
            '',
            'Важнейшие элементы, которые нужно запомнить: `class`, создание экземпляра, `__init__`, `self`, атрибуты и методы.',
            '',
            '## Самостоятельная практика',
            '',
            '1. Создай класс `Book` с названием, автором и годом издания.',
            '2. Добавь метод, который выводит информацию о книге.',
            '3. Создай несколько объектов одного класса с разными значениями.',
            '4. Реализуй классы `Weight`, `Item` и `Scales`.',
            '5. Добавь в `Scales` методы добавления и удаления гирь, а также проверки равенства масс.'
        ),
    ],
};