"""
Custom permissions for users app.
"""
from rest_framework import permissions


class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Custom permission to only allow owners or admins to access an object.
    """
    
    def has_object_permission(self, request, view, obj):
        # Admin users have full access
        if request.user.role == 'admin':
            return True
        
        # HR managers can access all user data
        if request.user.role == 'hr_manager':
            return True
        
        # Users can only access their own data
        return obj == request.user


class IsHRManagerOrAdmin(permissions.BasePermission):
    """
    Permission to only allow HR managers or admins to access certain views.
    """
    
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['admin', 'hr_manager']


class IsAdminOnly(permissions.BasePermission):
    """
    Permission to only allow admins to access certain views.
    """
    
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


class CanManageUser(permissions.BasePermission):
    """
    Permission to check if user can manage another user.
    """
    
    def has_object_permission(self, request, view, obj):
        # Admin users can manage anyone
        if request.user.role == 'admin':
            return True
        
        # HR managers can manage anyone
        if request.user.role == 'hr_manager':
            return True
        
        # Managers can manage their direct reports
        if hasattr(obj, 'manager') and obj.manager == request.user:
            return True
        
        # Users can manage themselves
        return obj == request.user
