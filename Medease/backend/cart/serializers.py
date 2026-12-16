from decimal import Decimal
from rest_framework import serializers

from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    medicine_title = serializers.CharField(source='medicine.title', read_only=True)
    medicine_pack_size = serializers.CharField(source='medicine.pack_size', read_only=True)
    medicine_price = serializers.DecimalField(
        source='medicine.price', max_digits=10, decimal_places=2, read_only=True
    )
    medicine_imageUrl = serializers.URLField(source='medicine.image_url', read_only=True)

    class Meta:
        model = CartItem
        fields = [
            'id',
            'medicine',
            'medicine_title',
            'medicine_pack_size',
            'medicine_price',
            'medicine_imageUrl',
            'quantity',
        ]


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_items = serializers.SerializerMethodField()
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ['id', 'items', 'total_items', 'total_price']

    def get_total_items(self, obj):
        return sum(item.quantity for item in obj.items.all())

    def get_total_price(self, obj):
        total = sum(
            (item.medicine.price * item.quantity for item in obj.items.all()),
            Decimal('0.00'),
        )
        return f"{total:.2f}"
