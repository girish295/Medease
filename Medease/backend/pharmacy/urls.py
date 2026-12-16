from django.urls import path

from .views import (
    PharmacyDashboardView,
    PharmacyMedicineDetailView,
    PharmacyMedicineListCreateView,
    PharmacyOrderItemAdvanceView,
    PharmacyOrderListView,
    RestockOrderAdvanceView,
    RestockOrderListCreateView,
)

urlpatterns = [
    path('medicines/', PharmacyMedicineListCreateView.as_view(), name='pharmacy-medicine-list'),
    path('medicines/<int:pk>/', PharmacyMedicineDetailView.as_view(), name='pharmacy-medicine-detail'),
    path('orders/', PharmacyOrderListView.as_view(), name='pharmacy-order-list'),
    path('orders/<int:pk>/', PharmacyOrderItemAdvanceView.as_view(), name='pharmacy-order-advance'),
    path('dashboard/', PharmacyDashboardView.as_view(), name='pharmacy-dashboard'),
    path('restocks/', RestockOrderListCreateView.as_view(), name='pharmacy-restock-list'),
    path('restocks/<int:pk>/', RestockOrderAdvanceView.as_view(), name='pharmacy-restock-advance'),
]
