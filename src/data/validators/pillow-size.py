import os
from PIL import Image

def _validate():
    if not os.path.exists("/tmp/input.png"):
        return {"passed": False, "message": "Исходное изображение не найдено"}
    img = Image.open("/tmp/input.png")
    w, h = img.size
    if str(w) in STDOUT and str(h) in STDOUT:
        return {"passed": True, "message": ""}
    return {"passed": False, "message": f"Выведите размер изображения: {w} и {h}"}

VALIDATOR_RESULT = _validate()