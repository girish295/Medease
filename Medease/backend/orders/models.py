from django.conf import settings
from django.db import models
from django.utils import timezone

from medicines.models import Medicine

ORDER_STATUS_CHOICES = [
    ('placed', 'Placed'),
    ('shipped', 'Shipped'),
    ('delivered', 'Delivered'),
    ('cancelled', 'Cancelled'),
]

PAYMENT_METHOD_CHOICES = [
    ('COD', 'Cash on Delivery'),
    ('CARD', 'Card'),
]


class Order(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='orders',
    )
    order_number = models.CharField(max_length=32, unique=True)
    payment_method = models.CharField(
        max_length=10,
        choices=PAYMENT_METHOD_CHOICES,
        default='COD',
    )
    is_paid = models.BooleanField(default=False)
    doctor_name = models.CharField(max_length=255, blank=True, default='')
    full_name = models.CharField(max_length=255)
    phone = models.CharField(max_length=30)
    address = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    pincode = models.CharField(max_length=20)
    status = models.CharField(
        max_length=20,
        choices=ORDER_STATUS_CHOICES,
        default='placed',
    )
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    delivery_date = models.DateField(null=True, blank=True)
    delivery_time_slot = models.CharField(max_length=50, blank=True, default='')
    created_at = models.DateTimeField(default=timezone.now)

    @property
    def can_cancel(self):
        if self.status != 'placed':
            return False
        return not self.items.exclude(status='placed').exists()

    def sync_status_from_items(self):
        statuses = list(self.items.values_list('status', flat=True))
        if not statuses:
            return
        if all(s == 'cancelled' for s in statuses):
            self.status = 'cancelled'
        else:
            active = [s for s in statuses if s != 'cancelled']
            if all(s == 'delivered' for s in active):
                self.status = 'delivered'
                if self.payment_method == 'COD':
                    self.is_paid = True
            elif all(s in ('shipped', 'delivered') for s in active):
                self.status = 'shipped'
            else:
                self.status = 'placed'
        self.save()

    def __str__(self):
        return f"{self.order_number} ({self.status})"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    medicine = models.ForeignKey(
        Medicine,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='order_items',
    )
    pharmacy = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='pharmacy_order_items',
    )
    medicine_title = models.CharField(max_length=255)
    medicine_manufacturer = models.CharField(max_length=255)
    medicine_pack_size = models.CharField(max_length=100)
    medicine_image_url = models.URLField(max_length=500, blank=True, default='')
    price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField(default=1)
    status = models.CharField(
        max_length=20,
        choices=ORDER_STATUS_CHOICES,
        default='placed',
    )

    @property
    def subtotal(self):
        return self.price * self.quantity

    def __str__(self):
        return f"{self.medicine_title} x {self.quantity} ({self.status})"
