from rest_framework import serializers

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = [
            'id',
            'medicine',
            'medicine_title',
            'medicine_manufacturer',
            'medicine_pack_size',
            'medicine_image_url',
            'price',
            'quantity',
            'subtotal',
            'status',
        ]

    def get_subtotal(self, obj):
        return f"{obj.price * obj.quantity:.2f}"


class OrderListSerializer(serializers.ModelSerializer):
    item_count = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id',
            'order_number',
            'created_at',
            'status',
            'total_amount',
            'item_count',
            'is_paid',
            'payment_method',
            'delivery_date',
            'delivery_time_slot',
        ]

    def get_item_count(self, obj):
        return sum(item.quantity for item in obj.items.all())


class OrderDetailSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    can_cancel = serializers.BooleanField(read_only=True)
    address_details = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id',
            'order_number',
            'created_at',
            'status',
            'total_amount',
            'payment_method',
            'is_paid',
            'doctor_name',
            'delivery_date',
            'delivery_time_slot',
            'can_cancel',
            'address_details',
            'items',
        ]

    def get_address_details(self, obj):
        return {
            'full_name': obj.full_name,
            'phone': obj.phone,
            'address': obj.address,
            'city': obj.city,
            'state': obj.state,
            'pincode': obj.pincode,
        }


class AddressInputSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=255)
    phone = serializers.CharField(max_length=30)
    address = serializers.CharField()
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=100)
    pincode = serializers.CharField(max_length=20)


class CheckoutSerializer(serializers.Serializer):
    payment_method = serializers.ChoiceField(choices=['COD', 'CARD'])
    doctor_name = serializers.CharField(required=False, allow_blank=True, default='')
    delivery_date = serializers.DateField(required=False, allow_null=True, default=None)
    delivery_time_slot = serializers.CharField(required=False, allow_blank=True, default='')
    address = AddressInputSerializer()
