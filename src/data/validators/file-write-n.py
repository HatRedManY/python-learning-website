def _validate():
    if 'open(' not in STUDENT_CODE or 'input(' not in STUDENT_CODE:
        return {"passed": False, "message": "Используйте input() и open()"}
    if "'a'" not in STUDENT_CODE and '"a"' not in STUDENT_CODE:
        return {"passed": False, "message": "Открывайте файл в режиме добавления 'a'"}
    try:
        with open('text_file.txt', 'r', encoding='utf-8') as f:
            content = f.read()
    except FileNotFoundError:
        return {"passed": False, "message": "Файл text_file.txt не создан"}
    lines = [l for l in content.splitlines() if l]
    if len(lines) < 1:
        return {"passed": False, "message": "Файл пуст"}
    first = lines[0]
    if not all(l == first for l in lines):
        return {"passed": False, "message": "Строки в файле различаются"}
    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()