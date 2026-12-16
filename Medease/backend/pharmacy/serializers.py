from rest_framework import serializers

from medicines.models import Medicine
from orders.models import OrderItem
from .models import RestockOrder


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
    delivery_date = serializers.DateField(source='order.delivery_date', read_only=True)
    delivery_time_slot = serializers.CharField(source='order.delivery_time_slot', read_only=True)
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
            'delivery_date',
            'delivery_time_slot',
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


class RestockOrderSerializer(serializers.ModelSerializer):
    medicine_title = serializers.CharField(source='medicine.title', read_only=True)
    medicine_pack_size = serializers.CharField(source='medicine.pack_size', read_only=True)
    next_status = serializers.SerializerMethodField()

    class Meta:
        model = RestockOrder
        fields = [
            'id',
            'medicine',
            'medicine_title',
            'medicine_pack_size',
            'manufacturer',
            'quantity',
            'status',
            'next_status',
            'created_at',
        ]
        read_only_fields = ['id', 'manufacturer', 'status', 'created_at']

    def get_next_status(self, obj):
        transitions = {'ordered': 'in_transit', 'in_transit': 'received'}
        return transitions.get(obj.status)
