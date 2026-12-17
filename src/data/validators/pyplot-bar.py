import sys

def _validate():
    if 'matplotlib.pyplot' not in sys.modules:
        return {"passed": False, "message": "Импортируйте matplotlib.pyplot"}
    import matplotlib.pyplot as plt
    if not plt.get_fignums():
        return {"passed": False, "message": "График не создан"}
    fig = plt.gcf()
    if not fig.axes:
        return {"passed": False, "message": "Нет осей на графике"}
    ax = fig.axes[0]
    if len(ax.patches) < 3:
        return {"passed": False, "message": "Постройте столбчатую диаграмму через plt.bar()"}
    if not ax.get_title():
        return {"passed": False, "message": "Добавьте заголовок через plt.title()"}
    if not ax.get_xlabel() or not ax.get_ylabel():
        return {"passed": False, "message": "Подпишите оси через plt.xlabel() и plt.ylabel()"}
    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()