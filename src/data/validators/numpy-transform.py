import ast

def _validate():
    if "transpose" not in STUDENT_CODE and ".T" not in STUDENT_CODE:
        return {"passed": False, "message": "Используйте транспонирование (.T или transpose)"}
    if "sort" not in STUDENT_CODE:
        return {"passed": False, "message": "Используйте сортировку"}
    if "axis=1" not in STUDENT_CODE and "axis=0" not in STUDENT_CODE:
        return {"passed": False, "message": "Укажите axis для сортировки"}
    if not STDOUT.strip():
        return {"passed": False, "message": "Выведите результаты"}
    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()