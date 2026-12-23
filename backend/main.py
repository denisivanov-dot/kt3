from io import BytesIO
from pathlib import Path
from uuid import uuid4

from fastapi import FastAPI, File, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from PIL import Image, ImageOps, UnidentifiedImageError

IMAGE_DIR = Path(__file__).parent / "images"
IMAGE_DIR.mkdir(exist_ok=True)
MAX_SIZE = 5 * 1024 * 1024
FORMATS = {"image/png": ("PNG", ".png"), "image/jpeg": ("JPEG", ".jpg")}

app = FastAPI(title="Image upload API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
app.mount("/images", StaticFiles(directory=IMAGE_DIR), name="images")


@app.post("/upload")
async def upload_image(request: Request, file: UploadFile = File(...)):
    if file.content_type not in FORMATS:
        raise HTTPException(400, "Выберите изображение PNG или JPEG.")

    data = await file.read(MAX_SIZE + 1)
    if len(data) > MAX_SIZE:
        raise HTTPException(400, "Размер изображения не должен превышать 5 МБ.")

    image_format, extension = FORMATS[file.content_type]
    try:
        with Image.open(BytesIO(data)) as source:
            if source.format != image_format:
                raise HTTPException(400, "Содержимое файла не соответствует его формату.")
            preview = ImageOps.exif_transpose(source)
            preview.thumbnail((320, 320))
            if image_format == "JPEG":
                preview = preview.convert("RGB")
            image_id = uuid4().hex
            original_name = f"{image_id}{extension}"
            thumbnail_name = f"{image_id}_thumb{extension}"
            preview.save(IMAGE_DIR / thumbnail_name, format=image_format)
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError):
        raise HTTPException(400, "Не удалось прочитать изображение. Проверьте файл.") from None

    (IMAGE_DIR / original_name).write_bytes(data)
    return {
        "url": str(request.url_for("images", path=original_name)),
        "thumbnail_url": str(request.url_for("images", path=thumbnail_name)),
    }
