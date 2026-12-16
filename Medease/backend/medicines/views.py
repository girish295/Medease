import django_filters
from rest_framework import filters, generics, permissions, status
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Medicine
from .serializers import MedicineSerializer


class MedicinePagination(PageNumberPagination):
    page_size = 5
    page_size_query_param = 'page_size'
    max_page_size = 100

    def get_paginated_response(self, data):
        return Response({
            'count': self.page.paginator.count,
            'total_pages': self.page.paginator.num_pages,
            'next': self.get_next_link(),
            'previous': self.get_previous_link(),
            'results': data,
        })


class MedicineFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(field_name='category', lookup_expr='exact')
    manufacturer = django_filters.CharFilter(field_name='manufacturer', lookup_expr='exact')
    rating = django_filters.NumberFilter(field_name='rating', lookup_expr='gte')
    is_prescription = django_filters.BooleanFilter(field_name='is_prescription')

    class Meta:
        model = Medicine
        fields = ['category', 'manufacturer', 'rating', 'is_prescription']


def get_visible_medicines(user):
    """Return medicines visible to the requesting user."""
    if user and user.is_authenticated:
        return Medicine.objects.all().order_by('id')
    return Medicine.objects.filter(is_prescription=False).order_by('id')


class MedicineListView(generics.ListAPIView):
    serializer_class = MedicineSerializer
    pagination_class = MedicinePagination
    permission_classes = [permissions.AllowAny]
    filter_backends = [
        django_filters.rest_framework.DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    filterset_class = MedicineFilter
    search_fields = ['title', 'manufacturer']
    ordering_fields = ['price', 'rating', 'id']

    def get_queryset(self):
        return get_visible_medicines(self.request.user)

    def list(self, request, *args, **kwargs):
        is_rx = request.query_params.get('is_prescription', '').lower()
        if is_rx == 'true' and not request.user.is_authenticated:
            return Response(
                {'detail': 'Authentication credentials were not provided.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        return super().list(request, *args, **kwargs)


class MedicineDetailView(generics.RetrieveAPIView):
    serializer_class = MedicineSerializer
    permission_classes = [permissions.AllowAny]
    queryset = Medicine.objects.all()

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.is_prescription and not request.user.is_authenticated:
            return Response(
                {'detail': 'Authentication required to view prescription medicines.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        data = self.get_serializer(instance).data
        similar_qs = get_visible_medicines(request.user).filter(
            category=instance.category
        ).exclude(id=instance.id)[:4]
        data['similar_medicines'] = MedicineSerializer(similar_qs, many=True).data
        return Response(data)


class MedicineFiltersMetaView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        categories = [choice[0] for choice in Medicine.CATEGORY_CHOICES]
        manufacturers = list(
            get_visible_medicines(request.user)
            .values_list('manufacturer', flat=True)
            .distinct()
            .order_by('manufacturer')
        )
        return Response({
            'categories': categories,
            'manufacturers': manufacturers,
        })
