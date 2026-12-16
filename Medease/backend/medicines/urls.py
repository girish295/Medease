from django.urls import path

from .views import MedicineDetailView, MedicineFiltersMetaView, MedicineListView

urlpatterns = [
    path('', MedicineListView.as_view(), name='medicine-list'),
    path('filters/', MedicineFiltersMetaView.as_view(), name='medicine-filters'),
    path('<int:pk>/', MedicineDetailView.as_view(), name='medicine-detail'),
]
