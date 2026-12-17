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
    if len(ax.collections) < 1:
        return {"passed": False, "message": "Постройте точечный график через plt.scatter()"}
    if not ax.get_title():
        return {"passed": False, "message": "Добавьте заголовок через plt.title()"}
    if not any(g.get_visible() for g in ax.get_xgridlines()):
        return {"passed": False, "message": "Включите сетку через plt.grid(True)"}
    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()