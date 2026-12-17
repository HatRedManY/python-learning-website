import sys

def _validate():
    if 'matplotlib.pyplot' not in sys.modules:
        return {"passed": False, "message": "Импортируйте matplotlib.pyplot"}
    import matplotlib.pyplot as plt
    if not plt.get_fignums():
        return {"passed": False, "message": "Рисунок не создан"}
    fig = plt.gcf()
    if len(fig.axes) < 2:
        return {"passed": False, "message": "Нужно создать минимум 2 области (subplots/subplot)"}
    for idx, ax in enumerate(fig.axes[:2]):
        has_data = len(ax.lines) > 0 or len(ax.patches) > 0 or len(ax.collections) > 0
        if not has_data:
            return {"passed": False, "message": f"На графике №{idx + 1} нет данных"}
    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()