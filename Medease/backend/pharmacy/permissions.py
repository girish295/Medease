from rest_framework import permissions


class IsPharmacyUser(permissions.BasePermission):
    message = 'Only pharmacy accounts can access this resource.'

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and getattr(request.user, 'user_type', None) == 'pharmacy'
        )


class IsMedicineOwner(permissions.BasePermission):
    message = 'You do not have permission to modify this medicine.'

    def has_object_permission(self, request, view, obj):
        return obj.pharmacy_id == request.user.id
