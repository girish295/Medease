from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def api_root(request):
    return JsonResponse({
        'status': 'ok',
        'app': 'MedEase API',
        'endpoints': [
            '/api/medicines/',
            '/api/users/login/',
            '/api/users/register/',
            '/api/cart/',
            '/api/orders/',
            '/api/pharmacy/dashboard/',
        ],
    })


urlpatterns = [
    path('', api_root, name='api-root'),
    path('admin/', admin.site.urls),
    path('api/users/', include('users.urls')),
    path('api/medicines/', include('medicines.urls')),
    path('api/cart/', include('cart.urls')),
    path('api/orders/', include('orders.urls')),
    path('api/pharmacy/', include('pharmacy.urls')),
]
