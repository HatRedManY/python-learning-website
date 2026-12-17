import io
import contextlib

def _validate():
    win = globals().get('window')
    if win is None:
        return {"passed": False, "message": "Окно MainWindow не создано"}
    if not (hasattr(win, 'check') and hasattr(win, 'radio') and hasattr(win, 'slider')):
        return {"passed": False, "message": "Нужны атрибуты check, radio, slider"}

    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        win.check.setChecked(True)
        win.radio.setChecked(True)
        win.slider.setValue(42)
    out = buf.getvalue()

    if 'Галочка нажата - True' not in out:
        return {"passed": False, "message": "При переключении QCheckBox должно печататься состояние"}
    if 'Круглящок нажат - True' not in out:
        return {"passed": False, "message": "При переключении QRadioButton должно печататься состояние"}
    if 'Положение слайдера - 42' not in out:
        return {"passed": False, "message": "При изменении QSlider должно печататься значение"}
    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()