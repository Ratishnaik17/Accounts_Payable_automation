import os
import re
from pydantic import BaseModel, Field
from typing import List, Optional
from langchain_mistralai import ChatMistralAI

API_KEY = os.getenv("MISTRAL_API_KEY")

class LineItem(BaseModel):
    description: Optional[str] = Field(None, description="Description of the item or service")
    quantity: Optional[str] = Field(None, description="Quantity ordered or received")
    unit_price: Optional[str] = Field(None, description="Unit price of the item")
    amount: Optional[str] = Field(None, description="Total amount for this line item")

class InvoiceData(BaseModel):
    vendor_name: Optional[str] = Field(None, description="Name of the vendor")
    vendor_gstin: Optional[str] = Field(None, description="GSTIN number of the vendor if present")
    invoice_number: Optional[str] = Field(None, description="Invoice number")
    invoice_date: Optional[str] = Field(None, description="Invoice date in YYYY-MM-DD format")
    due_date: Optional[str] = Field(None, description="Due date in YYYY-MM-DD format")
    currency: Optional[str] = Field(None, description="Currency code like USD, INR, etc.")
    amount: Optional[str] = Field(None, description="Total invoice amount")
    subtotal: Optional[str] = Field(None, description="Subtotal amount before tax")
    tax_amount: Optional[str] = Field(None, description="Tax amount")
    payment_terms: Optional[str] = Field(None, description="Payment terms like Net 30, immediate, etc.")
    po_number: Optional[str] = Field(None, description="Purchase Order number (PO Number) if present")
    grn_number: Optional[str] = Field(None, description="Goods Receipt Note number (GRN Number) if present")
    line_items: List[LineItem] = Field(default_factory=list, description="List of all items or services listed in the invoice table")


def generate_mock_invoice_data(ocr_text):
    """
    Regex Fallback Parser:
    This function parses core invoice details using Regular Expressions when:
      1. The MISTRAL_API_KEY environment variable is not set.
      2. The ChatMistralAI model call fails or runs out of credits.
      3. LangChain structured output parsing fails to build the Pydantic schema.
    """
    # [Regex Fallback] 1. Extract Purchase Order (PO) Number
    # Matches patterns like "Purchase Order", "PO", "P.O.", "PO Number", "PO#" followed by alphanumeric characters
    po_match = re.search(
        r'(?:Purchase\s*Order\s*Note|Purchase\s*Order|PO|P\.O\.)\s*(?:\bNo\b|\bNumber\b|#)?[:\-\s]*([A-Z0-9\-]+)',
        ocr_text,
        re.IGNORECASE
    )
    po_number = po_match.group(1).strip() if po_match else "PO001"

    # [Regex Fallback] 2. Extract Goods Receipt Note (GRN) Number
    # Matches patterns like "Goods Receipt Note", "GRN", "GRN Number", "GRN#" followed by alphanumeric characters
    grn_match = re.search(
        r'(?:Goods\s*Receipt\s*Note|Receipt\s*Note|Goods\s*Receipt|GRN)\s*(?:\bNo\b|\bNumber\b|#)?[:\-\s]*([A-Z0-9\-]+)',
        ocr_text,
        re.IGNORECASE
    )
    grn_number = grn_match.group(1).strip() if grn_match else "GRN001"

    # [Regex Fallback] 3. Extract Vendor GSTIN (GST Tax Number)
    # Matches standard 15-character Indian GSTIN format (e.g. 22AAAAA0000A1Z1)
    gst_match = re.search(
        r'([0-9]{2}[A-Z]{5}[0-9]{4}[A-Z0-9]{4})',
        ocr_text
    )
    gst_number = gst_match.group(1).strip() if gst_match else ""

    # [Regex Fallback] 4. Extract Invoice Number
    # Matches common headings like "Invoice", "Inv", "Invoice No", "Invoice #" followed by code
    inv_match = re.search(
        r'(?:Invoice|Inv)\s*(?:No|Number|#)?[:\-\s]*([A-Z0-9\-]+)',
        ocr_text,
        re.IGNORECASE
    )
    inv_number = inv_match.group(1).strip() if inv_match else "INV-MOCK-001"

    # [Regex Fallback] 5. Extract Invoice Date
    # Matches YYYY-MM-DD date formats preceded by "Date" or "Inv Date" keywords
    date_match = re.search(
        r'(?:Date|Inv\s*Date)[:\-\s]*([0-9]{4}\-[0-9]{2}\-[0-9]{2})',
        ocr_text,
        re.IGNORECASE
    )
    inv_date = date_match.group(1).strip() if date_match else "2026-06-12"

    # [Regex Fallback] 6. Extract Total Invoice Amount
    # Matches numbers formatted like 0,000.00 preceded by Total, Amount, Due, or Net
    amount_match = re.search(
        r'(?:Total|Amount|Due|Net)\s*(?:Amount)?[:\-\s]*\$?([0-9,]+\.[0-9]{2})',
        ocr_text,
        re.IGNORECASE
    )
    amount = amount_match.group(1).replace(',', '').strip() if amount_match else "26500.00"

    # [Regex Fallback] 7. Extract Vendor Name
    # Inspects raw text keywords to map common vendor signatures, falling back to a default label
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
    if not API_KEY or API_KEY == "YOUR_MISTRAL_API_KEY" or len(API_KEY) < 10:
        # [Regex Fallback Commented Out]
        # In mock mode, we previously fell back to regex-based parsing if the API key was missing:
        # return generate_mock_invoice_data(ocr_text)
        raise ValueError("Mistral API key is not configured in .env. Regex Fallback is disabled.")

    try:
        llm = ChatMistralAI(
            model="mistral-small-latest",
            mistral_api_key=API_KEY,
            temperature=0
        )
        structured_llm = llm.with_structured_output(InvoiceData, include_raw=True)
        res_dict = structured_llm.invoke(f"Extract all invoice information from the OCR text:\n\n{ocr_text}")
        
        result = res_dict["parsed"]
        raw_msg = res_dict["raw"]
        
        usage = getattr(raw_msg, "usage_metadata", {}) or {}
        input_tokens = usage.get("input_tokens", 0)
        output_tokens = usage.get("output_tokens", 0)
        total_tokens = usage.get("total_tokens", 0)
        
        # Calculate cost based on $0.15/1M input and $0.60/1M output tokens
        ai_cost = (input_tokens * 0.00000015) + (output_tokens * 0.00000060)

        return {
            "data": result.dict(),
            "input_tokens": input_tokens,
            "output_tokens": output_tokens,
            "total_tokens": total_tokens,
            "ai_cost": ai_cost
        }
    except Exception as e:
        print(f"LangChain structured output extraction failed: {str(e)}")
        # [Regex Fallback Commented Out]
        # Previously, if the AI API call failed at runtime, we fell back to regex-based mock parsing:
        # return generate_mock_invoice_data(ocr_text)
        raise e
