def _validate():
    win = globals().get('window')
    if win is None:
        return {"passed": False, "message": "Окно MainWindow не создано"}
    QMessageBox = globals().get('QMessageBox')
    if QMessageBox is None:
        return {"passed": False, "message": "QMessageBox не импортирован"}
    cases = [
        (QMessageBox.StandardButton.Yes, "Да"),
        (QMessageBox.StandardButton.No, "Нет"),
        (QMessageBox.StandardButton.Ok, "OK"),
        (QMessageBox.StandardButton.Ignore, "Игнор =("),
    ]
    for btn, expected in cases:
        QMessageBox._next_result = btn
        try:
            win.button.click()
        except Exception as e:
            return {"passed": False, "message": f"Ошибка при клике: {e}"}
        if win.label.text() != expected:
            return {"passed": False, "message": f"Для {btn} label = {win.label.text()!r}, ожидалось {expected!r}"}
    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()