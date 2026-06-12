from PIL import Image
from pdf2image import convert_from_path
import pytesseract
import os

pytesseract.pytesseract.tesseract_cmd = (
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)


def extract_text(file_path):

    extension = os.path.splitext(
        file_path
    )[1].lower()

    if extension == ".pdf":

        pages = convert_from_path(
            file_path,
            poppler_path=r"C:\Users\naikr\Downloads\PopplerRelease-26.02.0-0\poppler-26.02.0\Library\bin"
        )

        full_text = []

        for page in pages:

            text = pytesseract.image_to_string(
                page
            )

            full_text.append(text)

        return "\n".join(full_text)

    image = Image.open(file_path)

    return pytesseract.image_to_string(
        image
    )