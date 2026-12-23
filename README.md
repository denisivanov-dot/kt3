# Загрузка изображений

Практическое задание 3.3. React отправляет изображение в FastAPI через Axios. Сервер сохраняет оригинал и создаёт миниатюру с помощью Pillow.

## Запуск

Нужны Python 3.10+ и Node.js 20.19+ (или 22.12+).

В первом терминале:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Во втором терминале:

```bash
cd frontend
npm install
npm run dev
```

Откройте http://localhost:5173. API работает на http://localhost:8000. При необходимости адрес API можно задать в `frontend/.env` переменной `VITE_API_URL`.

Выберите PNG или JPEG размером до 5 МБ. До отправки появится локальный предпросмотр, после загрузки — миниатюра с сервера и ссылка на оригинал. Файлы сохраняются в `backend/images/` и доступны по адресу `/images/`.
