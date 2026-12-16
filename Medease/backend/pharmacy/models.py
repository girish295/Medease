from django.conf import settings
from django.db import models

from medicines.models import Medicine


class RestockOrder(models.Model):
    STATUS_CHOICES = [
        ('ordered', 'Ordered'),
        ('in_transit', 'In Transit'),
        ('received', 'Received'),
    ]

    pharmacy = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='restock_orders',
    )
    medicine = models.ForeignKey(
        Medicine,
        on_delete=models.CASCADE,
        related_name='restock_orders',
    )
    manufacturer = models.CharField(max_length=255)
    quantity = models.PositiveIntegerField(default=50)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='ordered',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Restock {self.medicine.title} x {self.quantity} ({self.status})"
