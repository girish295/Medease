from rest_framework import serializers

from medicines.models import Medicine
from orders.models import OrderItem


class PharmacyMedicineSerializer(serializers.ModelSerializer):
    class Meta:
        model = Medicine
        fields = [
            'id',
            'title',
            'manufacturer',
            'pack_size',
            'composition',
            'category',
            'price',
            'image_url',
            'rating',
            'total_reviews',
            'availability',
            'description',
            'is_prescription',
        ]
        read_only_fields = ['id', 'rating', 'total_reviews']


class PharmacyOrderItemSerializer(serializers.ModelSerializer):
    order_id = serializers.IntegerField(source='order.id', read_only=True)
    order_number = serializers.CharField(source='order.order_number', read_only=True)
    created_at = serializers.DateTimeField(source='order.created_at', read_only=True)
    customer_name = serializers.CharField(source='order.full_name', read_only=True)
    amount = serializers.SerializerMethodField()
    next_status = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = [
            'id',
            'order_id',
            'order_number',
            'created_at',
            'customer_name',
            'medicine_title',
            'medicine_pack_size',
            'price',
            'quantity',
            'amount',
            'status',
            'next_status',
        ]

    def get_amount(self, obj):
        return f"{obj.price * obj.quantity:.2f}"

    def get_next_status(self, obj):
        transitions = {'placed': 'shipped', 'shipped': 'delivered'}
        return transitions.get(obj.status)
