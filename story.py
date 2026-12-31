"""Build the same self-contained story for Streamlit and the offline preview."""
import base64
from io import BytesIO
import json
from pathlib import Path
import tomllib

from PIL import Image, ImageOps, UnidentifiedImageError

ROOT = Path(__file__).resolve().parent


def data_uri(data: bytes, mime: str) -> str:
    return f"data:{mime};base64," + base64.b64encode(data).decode("ascii")


def get_photo(folder: Path, number: int) -> str | None:
    # Convert phone photos upright, limit transfer size, and omit EXIF data.
    for path in sorted(folder.glob(f"{number}.*")):
        if path.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
            continue
        try:
            with Image.open(path) as image:
                image.thumbnail((1600, 1600))
                upright = ImageOps.exif_transpose(image).convert("RGB")
                buf = BytesIO()
                upright.save(buf, "JPEG", quality=89, optimize=True)
                return data_uri(buf.getvalue(), "image/jpeg")
        except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as error:
            raise ValueError(f"Please export {path.name} again as a JPEG.") from error
    return None


def render_story(root: Path = ROOT) -> str:
    def read(name):
        return (root / name).read_text(encoding="utf-8-sig").strip()

    data = tomllib.loads(read("story.toml"))
    for key in ("name", "nickname", "signature"):
        if not isinstance(data.get(key), str) or not data[key].strip():
            raise ValueError(f"Add text for {key} in story.toml.")
    memories = data.get("memories")
    if not isinstance(memories, list) or not memories:
        raise ValueError("Add a memory in story.toml.")
    photos = {}
    for memory in memories:
        if not isinstance(memory, dict):
            raise ValueError("Please check the memories in story.toml.")
        numbers = memory.get("photos")
        if not isinstance(numbers, list) or not 1 <= len(numbers) <= 2:
            raise ValueError("Choose one or two photos for each memory.")
        for number in numbers:
            if type(number) is not int or number < 1:
                raise ValueError("Give each photo a positive number.")
            if number not in photos:
                photos[number] = get_photo(root / "photos", number)
    data["letter"] = read("letter.txt") or "[Write your letter in letter.txt]"
    data["photos"] = photos

    page = read("index.html").replace("/*STYLE*/", read("style.css"))
    page = page.replace("/*SKY*/", read("sky.js"))
    page = page.replace("/*MUSIC*/", read("music.js")).replace("/*SCRIPT*/", read("main.js"))
    for name, mime in (
        ("serif.woff2", "font/woff2"),
        ("serif-italic.woff2", "font/woff2"),
        ("sans.woff2", "font/woff2"),
        ("envelope.webp", "image/webp"),
        ("alexandra.mp3", "audio/mpeg"),
    ):
        asset = (root / "assets" / name).read_bytes()
        page = page.replace(f"assets/{name}", data_uri(asset, mime))
    # User text only enters the page as inert JSON, then via textContent.
    return page.replace("/*STORY*/", json.dumps(data).replace("<", r"\u003c"))


if __name__ == "__main__":
    output = ROOT / "preview.html"
    output.write_text(render_story(), encoding="utf-8")
    print(f"Open {output} in your browser.")

