from rest_framework import serializers

from .models import Medicine


class MedicineSerializer(serializers.ModelSerializer):
    imageUrl = serializers.URLField(source='image_url', required=False, allow_blank=True)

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
            'imageUrl',
            'rating',
            'total_reviews',
            'availability',
            'description',
            'is_prescription',
            'pharmacy',
        ]
        read_only_fields = ['id', 'rating', 'total_reviews', 'pharmacy']
