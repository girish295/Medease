import uuid
from decimal import Decimal

from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from cart.models import Cart
from .models import Order, OrderItem
from .serializers import CheckoutSerializer, OrderDetailSerializer, OrderListSerializer


class OrderListView(generics.ListAPIView):
    serializer_class = OrderListSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).order_by('-created_at')


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderDetailSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user)


class CheckoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        cart, _ = Cart.objects.get_or_create(user=request.user)
        cart_items = list(cart.items.select_related('medicine', 'medicine__pharmacy'))
        if not cart_items:
            return Response(
                {'detail': 'Your cart is empty.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        total_amount = sum(
            (item.medicine.price * item.quantity for item in cart_items),
            Decimal('0.00'),
        )
        addr = data['address']
        order_number = f"MED-{uuid.uuid4().hex[:8].upper()}"

        order = Order.objects.create(
            user=request.user,
            order_number=order_number,
            payment_method=data['payment_method'],
            is_paid=(data['payment_method'] == 'CARD'),
            doctor_name=data.get('doctor_name', ''),
            full_name=addr['full_name'],
            phone=addr['phone'],
            address=addr['address'],
            city=addr['city'],
            state=addr['state'],
            pincode=addr['pincode'],
            status='placed',
            total_amount=total_amount,
            delivery_date=data.get('delivery_date'),
            delivery_time_slot=data.get('delivery_time_slot', ''),
        )

        for cart_item in cart_items:
            med = cart_item.medicine
            OrderItem.objects.create(
                order=order,
                medicine=med,
                pharmacy=med.pharmacy,
                medicine_title=med.title,
                medicine_manufacturer=med.manufacturer,
                medicine_pack_size=med.pack_size,
                medicine_image_url=med.image_url,
                price=med.price,
                quantity=cart_item.quantity,
                status='placed',
            )

        cart.items.all().delete()
        return Response(
            OrderDetailSerializer(order).data,
            status=status.HTTP_201_CREATED,
        )


class OrderCancelView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request, pk):
        order = get_object_or_404(Order, pk=pk, user=request.user)
        if not order.can_cancel:
            return Response(
                {'detail': 'This order can no longer be cancelled.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        order.items.update(status='cancelled')
        order.status = 'cancelled'
        order.save()
        return Response(OrderDetailSerializer(order).data)
