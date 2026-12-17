def _validate():
    win = globals().get('window')
    if win is None:
        return {"passed": False, "message": "Окно MainWindow не создано"}
    if not (hasattr(win, 'button') and hasattr(win, 'label') and hasattr(win, 'input')):
        return {"passed": False, "message": "Нужны атрибуты button, input, label"}
    try:
        win.input.setText("Проверка")
        win.button.click()
    except Exception as e:
        return {"passed": False, "message": f"Ошибка при клике: {e}"}
    if win.label.text() != "Проверка":
        return {"passed": False, "message": f"label = {win.label.text()!r}, ожидалось 'Проверка'"}
    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()