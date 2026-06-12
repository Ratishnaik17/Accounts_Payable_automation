import os
import json
import re

from dotenv import load_dotenv
from mistralai.client import Mistral

load_dotenv()

API_KEY = os.getenv("MISTRAL_API_KEY")

if API_KEY and API_KEY != "YOUR_MISTRAL_API_KEY" and len(API_KEY) > 10:
    try:
        client = Mistral(
            api_key=API_KEY
        )
    except Exception:
        client = None
else:
    client = None


def generate_mock_invoice_data(ocr_text):

    # Search for PO Number using common regex patterns
    po_match = re.search(
        r'(?:Purchase\s*Order\s*Note|Purchase\s*Order|PO|P\.O\.)\s*(?:\bNo\b|\bNumber\b|#)?[:\-\s]*([A-Z0-9\-]+)',
        ocr_text,
        re.IGNORECASE
    )
    po_number = po_match.group(1).strip() if po_match else "PO001"

    # Search for GRN Number
    grn_match = re.search(
        r'(?:Goods\s*Receipt\s*Note|Receipt\s*Note|Goods\s*Receipt|GRN)\s*(?:\bNo\b|\bNumber\b|#)?[:\-\s]*([A-Z0-9\-]+)',
        ocr_text,
        re.IGNORECASE
    )
    grn_number = grn_match.group(1).strip() if grn_match else "GRN001"

    # Search for GST Number
    gst_match = re.search(
        r'([0-9]{2}[A-Z]{5}[0-9]{4}[A-Z0-9]{4})',
        ocr_text
    )
    gst_number = gst_match.group(1).strip() if gst_match else ""

    # Search for Invoice Number
    inv_match = re.search(
        r'(?:Invoice|Inv)\s*(?:No|Number|#)?[:\-\s]*([A-Z0-9\-]+)',
        ocr_text,
        re.IGNORECASE
    )
    inv_number = inv_match.group(1).strip() if inv_match else "INV-MOCK-001"

    # Search for Date
    date_match = re.search(
        r'(?:Date|Inv\s*Date)[:\-\s]*([0-9]{4}\-[0-9]{2}\-[0-9]{2})',
        ocr_text,
        re.IGNORECASE
    )
    inv_date = date_match.group(1).strip() if date_match else "2026-06-12"

    # Search for Total Amount
    amount_match = re.search(
        r'(?:Total|Amount|Due|Net)\s*(?:Amount)?[:\-\s]*\$?([0-9,]+\.[0-9]{2})',
        ocr_text,
        re.IGNORECASE
    )
    amount = amount_match.group(1).replace(',', '').strip() if amount_match else "26500.00"

    # Parse vendor name
    vendor_name = "Templegate Vendor"
    if "acme" in ocr_text.lower():
        vendor_name = "Acme Corp"

    return {
        "vendor_name": vendor_name,
        "vendor_gstin": gst_number,
        "invoice_number": inv_number,
        "invoice_date": inv_date,
        "due_date": inv_date,
        "currency": "USD",
        "amount": amount,
        "subtotal": amount,
        "tax_amount": "0.00",
        "payment_terms": "Net 30",
        "po_number": po_number,
        "grn_number": grn_number,
        "line_items": [
            {
                "description": "Consulting Services",
                "quantity": "1",
                "unit_price": amount,
                "amount": amount
            }
        ]
    }


def extract_invoice_data(ocr_text):

    if not client:
        return generate_mock_invoice_data(ocr_text)

    prompt = f"""
You are an Accounts Payable invoice extraction assistant.

Extract all invoice information from the OCR text.

IMPORTANT RULES:

1. Return ONLY valid JSON.
2. Do NOT return markdown.
3. Do NOT explain anything.
4. If a field is missing, return an empty string.
5. Extract Purchase Order Number (PO Number) if present.
6. Extract GRN Number (Goods Receipt Note Number) if present.
7. If the invoice contains a materials/product/service table,
   extract every row into line_items.
8. line_items must contain:
   - description
   - quantity
   - unit_price
   - amount
9. Numeric values should not contain currency symbols.

JSON Schema:

{{
  "vendor_name": "",
  "vendor_gstin": "",
  "invoice_number": "",
  "invoice_date": "",
  "due_date": "",
  "currency": "",
  "amount": "",
  "subtotal": "",
  "tax_amount": "",
  "payment_terms": "",
  "po_number": "",
  "grn_number": "",
  "line_items": [
    {{
      "description": "",
      "quantity": "",
      "unit_price": "",
      "amount": ""
    }}
  ]
}}

Examples:

Invoice Text:
PO Number: PO001
GRN Number: GRN001

Output:
{{
  "po_number": "PO001",
  "grn_number": "GRN001"
}}

Invoice Text:
Purchase Order No: PO-2026-1001
Goods Receipt Note: GRN-5001

Output:
{{
  "po_number": "PO-2026-1001",
  "grn_number": "GRN-5001"
}}

OCR Text:

{ocr_text}
"""

    try:

        response = client.chat.complete(
            model="mistral-small-latest",
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        )

        content = response.choices[0].message.content

        content = (
            content
            .replace("```json", "")
            .replace("```", "")
            .strip()
        )

        return json.loads(content)

    except Exception:

        return generate_mock_invoice_data(ocr_text)
