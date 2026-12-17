def _validate():
    if 'open(' not in STUDENT_CODE or 'find(' not in STUDENT_CODE:
        return {"passed": False, "message": "Используйте open() и find()"}
    try:
        with open('text_file.txt', 'r', encoding='utf-8') as f:
            content = f.read()
    except FileNotFoundError:
        return {"passed": False, "message": "Файл text_file.txt не найден"}
    raw = _TASK_STDIN.replace('\r\n', '\n')
    needle = raw.split('\n')[0] if raw else ''
    has = needle in content
    expected = 'Вхождение есть' if has else 'Вхождение нет'
    if expected not in STDOUT:
        return {"passed": False, "message": f"Ожидалось '{expected}' для строки {needle!r}"}
    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()