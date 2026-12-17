def _validate():
    if 'open(' not in STUDENT_CODE:
        return {"passed": False, "message": "Используйте open() для работы с файлами"}
    try:
        with open('text_file2.txt', 'r', encoding='utf-8') as f:
            src = f.read()
    except FileNotFoundError:
        return {"passed": False, "message": "Файл text_file2.txt не найден"}
    try:
        with open('text_file3.txt', 'r', encoding='utf-8') as f:
            got = f.read()
    except FileNotFoundError:
        return {"passed": False, "message": "Файл text_file3.txt не создан"}

    def transform(text):
        word = ''
        new_word = ''
        out = []
        for ch in text:
            if ch.isalpha():
                word += ch
            else:
                left = 0
                right = len(word) - 1
                for _ in range(len(word)):
                    if left == 0 or left == len(word) - 1:
                        new_word += word[left]
                    else:
                        new_word += word[right]
                    left += 1
                    right -= 1
                out.append(new_word + ch)
                new_word = ''
                word = ''
        return ''.join(out)

    expected = transform(src)
    if got != expected:
        return {"passed": False, "message": "Содержимое text_file3.txt не совпадает с ожидаемым преобразованием"}
    return {"passed": True, "message": ""}

VALIDATOR_RESULT = _validate()