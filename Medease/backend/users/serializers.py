from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=4)
    email = serializers.EmailField(required=False, allow_blank=True, default='')
    preferred_category = serializers.CharField(required=False, allow_blank=True, default='')
    shop_name = serializers.CharField(required=False, allow_blank=True, default='')
    license_number = serializers.CharField(required=False, allow_blank=True, default='')
    shop_phone = serializers.CharField(required=False, allow_blank=True, default='')
    shop_address = serializers.CharField(required=False, allow_blank=True, default='')
    shop_city = serializers.CharField(required=False, allow_blank=True, default='')
    shop_state = serializers.CharField(required=False, allow_blank=True, default='')
    shop_pincode = serializers.CharField(required=False, allow_blank=True, default='')

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'password',
            'user_type',
            'preferred_category',
            'shop_name',
            'license_number',
            'shop_phone',
            'shop_address',
            'shop_city',
            'shop_state',
            'shop_pincode',
        ]

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
            user_type=validated_data.get('user_type', 'customer'),
            preferred_category=validated_data.get('preferred_category', ''),
            shop_name=validated_data.get('shop_name', ''),
            license_number=validated_data.get('license_number', ''),
            shop_phone=validated_data.get('shop_phone', ''),
            shop_address=validated_data.get('shop_address', ''),
            shop_city=validated_data.get('shop_city', ''),
            shop_state=validated_data.get('shop_state', ''),
            shop_pincode=validated_data.get('shop_pincode', ''),
        )


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'user_type',
            'preferred_category',
            'shop_name',
            'license_number',
            'shop_phone',
            'shop_address',
            'shop_city',
            'shop_state',
            'shop_pincode',
        ]
