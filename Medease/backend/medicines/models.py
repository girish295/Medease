from django.conf import settings
from django.db import models


class Medicine(models.Model):
    CATEGORY_CHOICES = [
        ('Pain Relief', 'Pain Relief'),
        ('Vitamins', 'Vitamins'),
        ('Cold & Cough', 'Cold & Cough'),
        ('Skin Care', 'Skin Care'),
        ('Baby Care', 'Baby Care'),
    ]
    AVAILABILITY_CHOICES = [
        ('In Stock', 'In Stock'),
        ('Out of Stock', 'Out of Stock'),
    ]

    title = models.CharField(max_length=255)
    manufacturer = models.CharField(max_length=255)
    pack_size = models.CharField(max_length=100)
    composition = models.CharField(max_length=255)
    category = models.CharField(max_length=100, choices=CATEGORY_CHOICES)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    image_url = models.URLField(max_length=500, blank=True, default='')
    rating = models.FloatField(default=4.0)
    total_reviews = models.PositiveIntegerField(default=0)
    availability = models.CharField(
        max_length=30,
        choices=AVAILABILITY_CHOICES,
        default='In Stock',
    )
    description = models.TextField(blank=True, default='')
    is_prescription = models.BooleanField(default=False)
    pharmacy = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='medicines',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} ({self.pack_size})"
