from datetime import timedelta
from decimal import Decimal

from django.db import transaction
from django.db.models import F, Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import filters, generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from medicines.models import Medicine
from medicines.views import MedicinePagination
from orders.models import OrderItem
from .models import RestockOrder
from .permissions import IsMedicineOwner, IsPharmacyUser
from .serializers import (
    PharmacyMedicineSerializer,
    PharmacyOrderItemSerializer,
    RestockOrderSerializer,
)


class PharmacyMedicineListCreateView(generics.ListCreateAPIView):
    serializer_class = PharmacyMedicineSerializer
    pagination_class = MedicinePagination
    permission_classes = [permissions.IsAuthenticated, IsPharmacyUser]
    filter_backends = [filters.SearchFilter]
    search_fields = ['title', 'manufacturer']

    def get_queryset(self):
        return Medicine.objects.filter(pharmacy=self.request.user).order_by('-id')

    def perform_create(self, serializer):
        serializer.save(pharmacy=self.request.user)


class PharmacyMedicineDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = PharmacyMedicineSerializer
    permission_classes = [permissions.IsAuthenticated, IsPharmacyUser, IsMedicineOwner]
    queryset = Medicine.objects.all()


class PharmacyOrderListView(generics.ListAPIView):
    serializer_class = PharmacyOrderItemSerializer
    permission_classes = [permissions.IsAuthenticated, IsPharmacyUser]

    def get_queryset(self):
        return (
            OrderItem.objects.filter(pharmacy=self.request.user)
            .select_related('order')
            .order_by('-order__created_at', '-id')
        )


class PharmacyOrderItemAdvanceView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsPharmacyUser]

    @transaction.atomic
    def patch(self, request, pk):
        item = get_object_or_404(OrderItem, pk=pk)
        if item.pharmacy_id != request.user.id:
            return Response(
                {'detail': 'You do not have permission to update this order item.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        transitions = {'placed': 'shipped', 'shipped': 'delivered'}
        next_status = transitions.get(item.status)
        if not next_status:
            return Response(
                {'detail': f'Cannot advance item from status "{item.status}".'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        requested_status = request.data.get('status')
        if requested_status and requested_status != next_status:
            return Response(
                {'detail': f'Next valid status is "{next_status}".'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        item.status = next_status
        item.save()
        item.order.sync_status_from_items()
        return Response(PharmacyOrderItemSerializer(item).data)


class PharmacyDashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsPharmacyUser]

    def get(self, request):
        user = request.user
        items = OrderItem.objects.filter(pharmacy=user).select_related('order')
        non_cancelled = items.exclude(status='cancelled')

        total_revenue = sum(
            (item.price * item.quantity for item in non_cancelled),
            Decimal('0.00'),
        )
        total_orders = items.values('order_id').distinct().count()
        total_medicines = Medicine.objects.filter(pharmacy=user).count()
        pending_items = items.filter(status='placed').order_by('-order__created_at')
        pending_to_ship = pending_items.count()

        still_to_ship = [
            {
                'id': item.id,
                'order_number': item.order.order_number,
                'medicine_title': item.medicine_title,
                'quantity': item.quantity,
                'amount': f"{item.price * item.quantity:.2f}",
            }
            for item in pending_items[:5]
        ]

        today = timezone.localdate()
        daily_sales = []
        for offset in range(6, -1, -1):
            day = today - timedelta(days=offset)
            day_items = [
                item for item in non_cancelled
                if timezone.localtime(item.order.created_at).date() == day
            ]
            day_rev = sum(
                (item.price * item.quantity for item in day_items),
                Decimal('0.00'),
            )
            day_orders = len({item.order_id for item in day_items})
            daily_sales.append({
                'date': day.isoformat(),
                'label': day.strftime('%a'),
                'revenue': float(day_rev),
                'orders': day_orders,
            })

        top_raw = (
            non_cancelled.values('medicine_title')
            .annotate(
                units_sold=Sum('quantity'),
                revenue=Sum(F('price') * F('quantity')),
            )
            .order_by('-units_sold', '-revenue')[:5]
        )
        top_medicines = [
            {
                'medicine_title': row['medicine_title'],
                'units_sold': row['units_sold'] or 0,
                'revenue': f"{(row['revenue'] or Decimal('0.00')):.2f}",
            }
            for row in top_raw
        ]

        items_by_status = {
            status_key: items.filter(status=status_key).count()
            for status_key in ('placed', 'shipped', 'delivered', 'cancelled')
        }

        out_of_stock = list(
            Medicine.objects.filter(pharmacy=user, availability='Out of Stock')
            .values('id', 'title', 'manufacturer', 'pack_size')
        )

        return Response({
            'summary': {
                'total_revenue': f"{total_revenue:.2f}",
                'total_orders': total_orders,
                'total_medicines': total_medicines,
                'pending_to_ship': pending_to_ship,
            },
            'still_to_ship': still_to_ship,
            'daily_sales': daily_sales,
            'top_medicines': top_medicines,
            'items_by_status': items_by_status,
            'out_of_stock': out_of_stock,
        })


class RestockOrderListCreateView(generics.ListCreateAPIView):
    serializer_class = RestockOrderSerializer
    permission_classes = [permissions.IsAuthenticated, IsPharmacyUser]

    def get_queryset(self):
        return (
            RestockOrder.objects.filter(pharmacy=self.request.user)
            .select_related('medicine')
            .order_by('-created_at')
        )

    def perform_create(self, serializer):
        med = serializer.validated_data['medicine']
        serializer.save(
            pharmacy=self.request.user,
            manufacturer=med.manufacturer,
            status='ordered',
        )


class RestockOrderAdvanceView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsPharmacyUser]

    @transaction.atomic
    def patch(self, request, pk):
        restock = get_object_or_404(RestockOrder, pk=pk)
        if restock.pharmacy_id != request.user.id:
            return Response(
                {'detail': 'You do not have permission to update this restock order.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        transitions = {'ordered': 'in_transit', 'in_transit': 'received'}
        next_status = transitions.get(restock.status)
        if not next_status:
            return Response(
                {'detail': 'This restock order has already been received.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        restock.status = next_status
        restock.save()

        if next_status == 'received':
            restock.medicine.availability = 'In Stock'
            restock.medicine.save(update_fields=['availability'])

        return Response(RestockOrderSerializer(restock).data)
