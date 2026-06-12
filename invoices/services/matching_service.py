import re
from purchase_orders.models import PurchaseOrder
from goods_receipts.models import (
    GRN
)

def normalize_po_number(po_str):
    if not po_str:
        return ""
    # Make uppercase and strip non-alphanumeric characters (like hyphens, spaces, etc.)
    normalized = re.sub(r'[^A-Z0-9]', '', po_str.upper())
    # Replace common OCR misrecognitions
    # Replace 'O' with '0'
    normalized = normalized.replace('O', '0')
    # Replace 'I' or 'L' with '1'
    normalized = normalized.replace('I', '1').replace('L', '1')
    # Replace 'S' with '5'
    normalized = normalized.replace('S', '5')
    # Replace 'Z' with '2'
    normalized = normalized.replace('Z', '2')
    # Replace 'B' with '8'
    normalized = normalized.replace('B', '8')
    return normalized

def perform_two_way_match(invoice):

    errors = []

    extracted_data = invoice.extracted_data or {}

    po_number = (
        extracted_data.get(
            "po_number",
            ""
        )
        .strip()
    )

    print("PO Number:", po_number)

    if not po_number:
        errors.append(
            "PO Number not found"
        )
        return errors
    print(
        "ALL POS:",
        list(
            PurchaseOrder.objects.all().values()
        )
    )
    
    po = PurchaseOrder.objects.filter(
        po_number__iexact=po_number
    ).first()

    if not po:
        normalized_target = normalize_po_number(po_number)
        all_pos = PurchaseOrder.objects.all()
        for candidate in all_pos:
            if normalize_po_number(candidate.po_number) == normalized_target:
                po = candidate
                break

    print("PO Found:", po)

    if not po:
        errors.append(
            "Purchase Order not found"
        )
        return errors

    try:
        invoice_amount = float(
            extracted_data.get(
                "amount",
                0
            )
        )
    except Exception:
        invoice_amount = 0

    if invoice_amount != float(
        po.total_amount
    ):
        errors.append(
            f"Amount mismatch. Invoice={invoice_amount}, PO={po.total_amount}"
        )

    if invoice.vendor_id != po.vendor_id:
        errors.append(
            "Vendor mismatch"
        )

    return errors
def perform_three_way_match(invoice):

    errors = []

    data = invoice.extracted_data or {}

    po_number = data.get(
        "po_number",
        ""
    ).strip()

    grn_number = data.get(
        "grn_number",
        ""
    ).strip()

    if not po_number:
        errors.append(
            "PO Number missing"
        )
        return errors

    if not grn_number:
        errors.append(
            "GRN Number missing"
        )
        return errors

    try:
        print("GRN NUMBER:", grn_number)

        print(
            "ALL GRNS:",
            list(
                GRN.objects.all().values()
            )
        )  

        grn = GRN.objects.filter(
            grn_number__iexact=grn_number
        ).first()

        if not grn:
            normalized_target = normalize_po_number(grn_number)
            all_grns = GRN.objects.all()
            for candidate in all_grns:
                if normalize_po_number(candidate.grn_number) == normalized_target:
                    grn = candidate
                    break

        if not grn:
            raise GRN.DoesNotExist

    except GRN.DoesNotExist:

        errors.append(
            "GRN not found"
        )

        return errors

    invoice_items = data.get(
        "line_items",
        []
    )

    for invoice_item in invoice_items:

        description = invoice_item.get(
            "description"
        )

        qty = int(
            invoice_item.get(
                "quantity",
                0
            )
        )

        grn_item = (
            grn.items
            .filter(
                description__iexact=
                description
            )
            .first()
        )

        if not grn_item:

            errors.append(
                f"{description} not found in GRN"
            )

            continue

        if qty != grn_item.quantity_received:

            errors.append(
                f"{description} quantity mismatch"
            )

    return errors    