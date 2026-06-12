from django.db import models


class Vendor(models.Model):

    vendor_name = models.CharField(max_length=255)

    gst_number = models.CharField(
        max_length=15,
        unique=True
    )

    email = models.EmailField()

    phone = models.CharField(max_length=15)

    address = models.TextField()

    bank_account = models.CharField(max_length=50)

    ifsc_code = models.CharField(max_length=20)

    status = models.CharField(
        max_length=20,
        choices=[
            ('PENDING', 'Pending'),
            ('APPROVED', 'Approved'),
            ('REJECTED', 'Rejected'),
        ],
        default='PENDING'
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.vendor_name
