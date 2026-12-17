import sys

def _validate():
    if 'matplotlib' not in STUDENT_CODE and 'plt' not in STUDENT_CODE:
        return {"passed": False, "message": "Используйте matplotlib.pyplot"}
    if 'matplotlib.pyplot' not in sys.modules:
        return {"passed": False, "message": "Модуль pyplot не был импортирован"}
    import matplotlib.pyplot as plt
    if not plt.get_fignums():
        return {"passed": False, "message": "График не создан"}
    fig = plt.gcf()
    if not fig.axes:
        return {"passed": False, "message": "На графике нет осей"}
    ax = fig.axes[0]
    if len(ax.lines) < 1:
        return {"passed": False, "message": "Постройте линейный график через plt.plot()"}
    line = ax.lines[0]
    if len(line.get_xdata()) < 2:
        return {"passed": False, "message": "На линейном графике должно быть минимум 2 точки"}
    if not ax.get_title():
        return {"passed": False, "message": "Добавьте заголовок через plt.title()"}
    if not ax.get_xlabel() or not ax.get_ylabel():
        return {"passed": False, "message": "Подпишите оси через plt.xlabel() и plt.ylabel()"}
    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()