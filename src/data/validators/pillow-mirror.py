import os
from PIL import Image, ImageOps

def _validate():
    if not os.path.exists("/tmp/result.png"):
        return {"passed": False, "message": "Файл /tmp/result.png не найден"}
    src = Image.open("/tmp/input.png")
    expected = ImageOps.mirror(src)
    result = Image.open("/tmp/result.png")
    if list(expected.getdata()) == list(result.getdata()):
        return {"passed": True, "message": ""}
    return {"passed": False, "message": "Изображение не является отражением по горизонтали"}

VALIDATOR_RESULT = _validate()