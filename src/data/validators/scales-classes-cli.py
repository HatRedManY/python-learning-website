import ast
import io
import contextlib

def _validate():
    try:
        tree = ast.parse(STUDENT_CODE)
    except SyntaxError as e:
        return {"passed": False, "message": f"Синтаксическая ошибка: {e}"}

    classes = {n.name for n in ast.walk(tree) if isinstance(n, ast.ClassDef)}
    for name in ('Weight', 'Item', 'Scales'):
        if name not in classes:
            return {"passed": False, "message": f"Нужен класс {name}"}

    if 'input(' not in STUDENT_CODE:
        return {"passed": False, "message": "Нужен консольный интерфейс с input()"}
    if 'exit(0)' not in STUDENT_CODE and 'sys.exit' not in STUDENT_CODE:
        return {"passed": False, "message": "При совпадении веса завершайте программу через exit(0) или sys.exit(0)"}

    Weight = globals().get('Weight')
    Item = globals().get('Item')
    Scales = globals().get('Scales')
    if not (Weight and Item and Scales):
        return {"passed": False, "message": "Классы должны быть определены глобально"}

    try:
        w = Weight(5)
        if getattr(w, 'mass', None) != 5 and getattr(w, 'get_mass', lambda: None)() != 5:
            return {"passed": False, "message": "Weight(5) должен хранить массу 5"}
    except Exception as e:
        return {"passed": False, "message": f"Ошибка Weight(5): {e}"}

    try:
        item = Item()
        m = getattr(item, 'mass', None)
        if not isinstance(m, (int, float)) or not (1 <= m <= 99):
            return {"passed": False, "message": "Item должен получать случайную массу 1..99"}
    except Exception as e:
        return {"passed": False, "message": f"Ошибка Item(): {e}"}

    try:
        sc = Scales()
        if not hasattr(sc, 'weights') or not isinstance(sc.weights, list):
            return {"passed": False, "message": "Scales.weights должен быть списком"}
        if not hasattr(sc, 'item') or not isinstance(sc.item, Item):
            return {"passed": False, "message": "Scales.item должен быть экземпляром Item"}
    except Exception as e:
        return {"passed": False, "message": f"Ошибка Scales(): {e}"}

    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            sc2 = Scales()
            sc2.item.mass = 5
            sc2.add_weight(5)
            sc2.check_is_equal()
    except SystemExit:
        pass
    out = buf.getvalue()
    if 'Вы нашли вес предмета' not in out:
        return {"passed": False, "message": "При совпадении веса программа должна вывести сообщение и завершиться"}

    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()