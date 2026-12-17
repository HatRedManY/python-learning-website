import ast
import re

def _find_weight_attr(obj, low=1, high=100):
    for v in vars(obj).values():
        if isinstance(v, (int, float)) and low <= v <= high:
            return v
    return None

def _validate():
    try:
        tree = ast.parse(STUDENT_CODE)
    except SyntaxError as e:
        return {"passed": False, "message": f"Синтаксическая ошибка: {e}"}

    class_names = {n.name for n in ast.walk(tree) if isinstance(n, ast.ClassDef)}
    required = [
        ("Гиря", "Weight", "Girya"),
        ("Предмет", "Item", "Predmet"),
        ("Весы", "Scales", "Vesy"),
    ]
    for variants in required:
        if not any(v in class_names for v in variants):
            return {"passed": False, "message": "Нужны классы Гиря, Предмет и Весы"}

    if "input" not in STUDENT_CODE:
        return {"passed": False, "message": "Нужен консольный интерфейс с input()"}

    if "random" not in STUDENT_CODE:
        return {"passed": False, "message": "Вес Предмета должен быть случайным (random)"}

    g = globals()
    girya_cls = g.get("Гиря") or g.get("Weight") or g.get("Girya")
    item_cls = g.get("Предмет") or g.get("Item") or g.get("Predmet")
    scales_cls = g.get("Весы") or g.get("Scales") or g.get("Vesy")

    if not (girya_cls and item_cls and scales_cls):
        return {"passed": False, "message": "Классы должны быть определены в глобальной области"}

    try:
        w = girya_cls(5)
        if _find_weight_attr(w, 1, 1000) != 5:
            return {"passed": False, "message": "Класс Гиря должен хранить переданный вес"}
    except Exception as e:
        return {"passed": False, "message": f"Ошибка при создании Гиря(5): {e}"}

    try:
        item = item_cls()
        iw = _find_weight_attr(item, 1, 100)
        if iw is None:
            return {"passed": False, "message": "Вес Предмета должен быть числом от 1 до 100"}
    except Exception as e:
        return {"passed": False, "message": f"Ошибка при создании Предмет(): {e}"}

    try:
        sc = scales_cls()
        attrs = list(vars(sc).values())
        has_list = any(isinstance(a, list) for a in attrs)
        has_item = any(isinstance(a, item_cls) for a in attrs)
        if not (has_list and has_item):
            return {"passed": False, "message": "Весы должны содержать список гирь и экземпляр Предмета"}
    except Exception as e:
        return {"passed": False, "message": f"Ошибка при создании Весы(): {e}"}

    nums = [int(x) for x in re.findall(r"\b\d+\b", STDOUT)]
    if not any(1 <= n <= 100 for n in nums):
        return {"passed": False, "message": "При совпадении веса нужно вывести вес Предмета (1..100)"}

    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()