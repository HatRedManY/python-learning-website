import ast

def _validate():
    tree = ast.parse(STUDENT_CODE)
    ops = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.BinOp):
            if isinstance(node.op, ast.Add):
                ops.add('add')
            if isinstance(node.op, ast.Sub):
                ops.add('sub')
            if isinstance(node.op, ast.Pow):
                ops.add('pow')
    if 'add' not in ops or 'sub' not in ops or 'pow' not in ops:
        return {"passed": False, "message": "Используйте операции +, -, **"}
    if "100" not in STUDENT_CODE:
        return {"passed": False, "message": "Используйте вычитание 100"}
    if not STDOUT.strip():
        return {"passed": False, "message": "Выведите результаты"}
    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()