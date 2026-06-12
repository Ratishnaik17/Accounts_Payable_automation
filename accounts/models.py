from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):

    ROLE_CHOICES = [
        ('ADMIN', 'Admin'),
        ('AP_EXECUTIVE', 'AP Executive'),
        ('MANAGER', 'Manager'),
        ('FINANCE_HEAD', 'Finance Head'),
    ]

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='AP_EXECUTIVE'
    )