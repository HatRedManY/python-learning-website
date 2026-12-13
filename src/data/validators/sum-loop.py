import ast

def _validate():
    try:
        tree = ast.parse(STUDENT_CODE)
    except SyntaxError as e:
        return {"passed": False, "message": f"Синтаксическая ошибка: {e}"}

    fors = [n for n in ast.walk(tree) if isinstance(n, ast.For)]
    if not fors:
        return {"passed": False, "message": "Нужно использовать цикл for"}

    has_accumulation = False
    for for_node in fors:
        for child in ast.walk(for_node):
            if isinstance(child, (ast.AugAssign, ast.Assign)):
                has_accumulation = True
                break
        if has_accumulation:
            break
    if not has_accumulation:
        return {"passed": False, "message": "Тело цикла должно накапливать сумму"}

    if any(isinstance(n, ast.Constant) and n.value == 15 for n in ast.walk(tree)):
        return {"passed": False, "message": "Нельзя писать ответ 15 напрямую — используйте цикл"}

    if STDOUT.strip() != "15":
        return {"passed": False, "message": f"Ожидалось 15, получено {STDOUT.strip()!r}"}

    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()