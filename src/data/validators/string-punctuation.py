import ast

def _validate():
    try:
        tree = ast.parse(STUDENT_CODE)
    except SyntaxError as e:
        return {"passed": False, "message": f"Синтаксическая ошибка: {e}"}

    if not any(isinstance(n, ast.FunctionDef) and n.name == "transformation" for n in ast.walk(tree)):
        return {"passed": False, "message": "Определите функцию transformation(line)"}

    fn = globals().get("transformation")
    if not callable(fn):
        return {"passed": False, "message": "Функция transformation не найдена"}

    raw = _TASK_STDIN.replace("\r\n", "\n")
    line = raw.split("\n")[0] if raw else ""
    punct = set(',.!?"-:;')
    expected = "".join(ch for ch in line if ch not in punct)

    try:
        got = fn(line)
    except Exception as e:
        return {"passed": False, "message": f"Ошибка вызова transformation: {e}"}

    if got != expected:
        return {"passed": False, "message": f"transformation вернула {got!r}, ожидалось {expected!r}"}

    if expected.strip() and expected not in STDOUT:
        return {"passed": False, "message": "Результат не выведен"}

    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()