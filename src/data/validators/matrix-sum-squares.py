import ast

def _validate():
    try:
        tree = ast.parse(STUDENT_CODE)
    except SyntaxError as e:
        return {"passed": False, "message": f"Синтаксическая ошибка: {e}"}

    raw = _TASK_STDIN.replace("\r\n", "\n")
    lines = [l.strip() for l in raw.split("\n") if l.strip() != ""]
    if len(lines) < 2:
        return {"passed": False, "message": "Нужно ввести количество строк и столбцов"}

    try:
        rows = int(lines[0])
        cols = int(lines[1])
        nums = [float(x.replace(",", ".")) for x in lines[2:2 + rows * cols]]
    except Exception as e:
        return {"passed": False, "message": f"Ошибка разбора входных данных: {e}"}

    if len(nums) != rows * cols:
        return {"passed": False, "message": "Не все элементы матрицы введены"}

    expected = sum(x * x for x in nums)

    found = None
    for line in STDOUT.strip().splitlines():
        s = line.strip().replace(",", ".")
        try:
            found = float(s)
        except Exception:
            pass

    if found is None:
        return {"passed": False, "message": "В выводе нет числового результата"}

    if abs(found - expected) < 1e-6:
        return {"passed": True, "message": ""}
    return {"passed": False, "message": f"Ожидалась сумма квадратов {expected}, получено {found}"}

VALIDATOR_RESULT = _validate()