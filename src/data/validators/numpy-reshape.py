import ast
import numpy as np

def _validate():
    if "numpy" not in STUDENT_CODE and "np" not in STUDENT_CODE:
        return {"passed": False, "message": "Используйте библиотеку numpy"}
    if "reshape" not in STUDENT_CODE:
        return {"passed": False, "message": "Используйте метод reshape"}
    lines = [l for l in STDOUT.strip().splitlines() if l.strip()]
    if len(lines) < 10:
        return {"passed": False, "message": "Ожидалось вывести 10 строк массива"}
    try:
        first = [float(x) for x in lines[0].split()]
        if len(first) != 10:
            return {"passed": False, "message": "В строке должно быть 10 чисел"}
    except Exception:
        return {"passed": False, "message": "Не удалось распознать числа в выводе"}
    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()