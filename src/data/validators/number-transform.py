import ast
import re

def _validate():
    try:
        tree = ast.parse(STUDENT_CODE)
    except SyntaxError as e:
        return {"passed": False, "message": f"Синтаксическая ошибка: {e}"}

    if not any(isinstance(n, ast.While) for n in ast.walk(tree)):
        return {"passed": False, "message": "Используйте цикл while"}

    if "input" not in STUDENT_CODE:
        return {"passed": False, "message": "Считайте число с помощью input()"}

    raw = _TASK_STDIN.replace("\r\n", "\n")
    lines = raw.split("\n")
    first = lines[0].strip() if lines else ""
    if not first:
        return {"passed": False, "message": "Нет входного числа в stdin"}

    try:
        number = str(float(first))
    except Exception:
        return {"passed": False, "message": "Не удалось преобразовать входное значение в число"}

    length = len(number) - 1
    last_digit = int(number[length])
    expected = []
    steps = 0
    while last_digit != 0 and steps < 1000:
        number = float(number[:-1]) * last_digit
        number = round(number, length)
        number = str(number)
        length = len(number) - 1
        last_digit = int(number[length])
        expected.append(number)
        steps += 1

    numeric = []
    for line in STDOUT.strip().splitlines():
        s = line.strip()
        if re.fullmatch(r"-?\d+(\.\d+)?", s):
            numeric.append(s)

    if numeric == expected:
        return {"passed": True, "message": ""}
    return {"passed": False, "message": f"Ожидалась последовательность {expected}, получено {numeric}"}

VALIDATOR_RESULT = _validate()