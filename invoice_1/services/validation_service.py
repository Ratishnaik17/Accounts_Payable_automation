import re
from invoice_1.models import Invoice
from vendors.models import Vendor

def validate_invoice(invoice):
    errors = []
    data = invoice.extracted_data or {}

    # Mandatory Fields
    required_fields = [
        "vendor_name",
        "invoice_number",
        "invoice_date",
        "amount"
    ]

    for field in required_fields:
        val = data.get(field)
        # Fallback to model fields if AI extracted data is missing
        if not val:
            if field == "vendor_name" and invoice.vendor:
                val = invoice.vendor.vendor_name
            elif field == "invoice_number" and invoice.invoice_number:
                val = invoice.invoice_number
            elif field == "invoice_date" and invoice.invoice_date:
                val = str(invoice.invoice_date)
            elif field == "amount" and invoice.amount is not None:
                try:
                    val = float(invoice.amount)
                except (ValueError, TypeError):
                    val = None

        if not val:
            errors.append(
                f"{field} is required"
            )

    # Duplicate Invoice Validation
    invoice_number = data.get(
        "invoice_number"
    ) or invoice.invoice_number

    if invoice_number:
        duplicate_exists = (
            Invoice.objects
            .exclude(id=invoice.id)
            .filter(
                invoice_number=invoice_number
            )
            .exists()
        )
        if duplicate_exists:
            errors.append(
                "Duplicate invoice number"
            )

    # GST Validation
    gst = data.get(
        "vendor_gstin"
    ) or (invoice.extracted_gst_number)

    if gst:
        gst_pattern = (
            r'^[0-9]{2}[A-Z]{5}[0-9]{4}'
        )
        if not re.match(
            gst_pattern,
            gst
        ):
            errors.append(
                "Invalid GST number"
            )

    # Amount Validation
    amount_str = data.get("amount")
    if amount_str is not None and amount_str != "":
        try:
            amount = float(amount_str)
        except Exception:
            amount = 0.0
    else:
        try:
            amount = float(invoice.amount) if invoice.amount is not None else 0.0
        except (ValueError, TypeError):
            amount = 0.0

    if amount <= 0:
        errors.append(
            "Amount must be greater than 0"
        )

    # Vendor Master Validation
    vendor_name = data.get(
        "vendor_name"
    )

    if vendor_name:
        vendor_exists = (
            Vendor.objects.filter(
                vendor_name__iexact=vendor_name
            ).exists()
        )
        if not vendor_exists:
            errors.append(
                "Vendor not found in vendor master"
            )
    else:
        if not invoice.vendor:
            errors.append(
                "Vendor not found in vendor master"
            )

    return errors
