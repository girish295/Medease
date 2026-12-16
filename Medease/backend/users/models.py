from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    USER_TYPE_CHOICES = [
        ('customer', 'Customer'),
        ('pharmacy', 'Pharmacy'),
    ]
    CATEGORY_CHOICES = [
        ('Pain Relief', 'Pain Relief'),
        ('Vitamins', 'Vitamins'),
        ('Cold & Cough', 'Cold & Cough'),
        ('Skin Care', 'Skin Care'),
        ('Baby Care', 'Baby Care'),
    ]
    user_type = models.CharField(
        max_length=20,
        choices=USER_TYPE_CHOICES,
        default='customer',
    )
    preferred_category = models.CharField(
        max_length=100,
        choices=CATEGORY_CHOICES,
        blank=True,
        default='',
    )
    shop_name = models.CharField(max_length=255, blank=True, default='')
    license_number = models.CharField(max_length=100, blank=True, default='')
    shop_phone = models.CharField(max_length=30, blank=True, default='')
    shop_address = models.TextField(blank=True, default='')
    shop_city = models.CharField(max_length=100, blank=True, default='')
    shop_state = models.CharField(max_length=100, blank=True, default='')
    shop_pincode = models.CharField(max_length=20, blank=True, default='')

    def __str__(self):
        return f"{self.username} ({self.user_type})"
