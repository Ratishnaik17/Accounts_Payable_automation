from langchain_core.documents import Document
from mistralai.client import Mistral
import os

def extract_text(file_path):
    """
    Extracts text from a PDF or image file using Mistral OCR API,
    wrapping the response in LangChain Document objects.
    """
    api_key = os.getenv("MISTRAL_API_KEY")
    if not api_key or api_key == "YOUR_MISTRAL_API_KEY" or len(api_key) < 10:
        raise ValueError("MISTRAL_API_KEY is not configured in .env or is invalid.")
        
    client = Mistral(api_key=api_key)
    
    # 1. Upload the file to Mistral OCR storage
    with open(file_path, "rb") as f:
        uploaded_file = client.files.upload(
            file={"file_name": os.path.basename(file_path), "content": f.read()},
            purpose="ocr"
        )
        
    # 2. Get signed url for the file ID
    signed_url = client.files.get_signed_url(file_id=uploaded_file.id)
    
    # 3. Call the Mistral OCR service
    ocr_response = client.ocr.process(
        model="mistral-ocr-latest",
        document={"type": "document_url", "document_url": signed_url.url}
    )
    
    # 4. Integrate with LangChain by representing each page as a Document
    docs = [
        Document(
            page_content=page.markdown,
            metadata={"page": getattr(page, "index", 0), "source": file_path}
        )
        for page in ocr_response.pages
    ]
    
    # Combine the markdown content from the LangChain Documents
    full_text = "\n\n".join([doc.page_content for doc in docs])
    pages_processed = len(docs)
    ocr_cost = pages_processed * 0.004

    return {
        "text": full_text,
        "pages_processed": pages_processed,
        "ocr_cost": ocr_cost
    }
