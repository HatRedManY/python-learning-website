import ast

def _validate():
    add = globals().get("add")
    if not callable(add):
        return {"passed": False, "message": "Функция add не определена"}

    test_cases = [((1, 2), 3), ((0, 0), 0), ((-5, 5), 0), ((10, -3), 7)]
    for args, expected in test_cases:
        try:
            got = add(*args)
        except Exception as e:
            return {"passed": False, "message": f"add{args} выбросила: {e}"}
        if got != expected:
            return {"passed": False, "message": f"add{args} = {got!r}, ожидалось {expected!r}"}

    try:
        tree = ast.parse(STUDENT_CODE)
    except SyntaxError:
        return {"passed": False, "message": "Синтаксическая ошибка"}

    if not any(isinstance(n, ast.BinOp) for n in ast.walk(tree)):
        return {"passed": False, "message": "В функции add должно быть арифметическое выражение"}

    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()