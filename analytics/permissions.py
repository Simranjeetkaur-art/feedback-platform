"""
Custom permissions for analytics app.
"""
from rest_framework import permissions


class CanViewAnalytics(permissions.BasePermission):
    """
    Permission to view analytics and reports.
    """
    
    def has_permission(self, request, view):
        return request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Admins and HR managers can view all analytics
        if user.role in ['admin', 'hr_manager']:
            return True
        
        # Users can view their own reports
        if hasattr(obj, 'reviewee'):
            return obj.reviewee == user
        
        # Survey creators can view reports for their surveys
        if hasattr(obj, 'survey') and hasattr(obj.survey, 'creator'):
            return obj.survey.creator == user
        
        return False


class CanGenerateReports(permissions.BasePermission):
    """
    Permission to generate reports.
    """
    
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['admin', 'hr_manager']
    
    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Admins and HR managers can generate all reports
        if user.role in ['admin', 'hr_manager']:
            return True
        
        # Survey creators can generate reports for their surveys
        if hasattr(obj, 'creator'):
            return obj.creator == user
        
        return False


class CanExportData(permissions.BasePermission):
    """
    Permission to export data.
    """
    
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['admin', 'hr_manager']


class CanViewDashboard(permissions.BasePermission):
    """
    Permission to view dashboard widgets.
    """
    
    def has_permission(self, request, view):
        return request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Public widgets are accessible to all authenticated users
        if obj.is_public:
            return True
        
        # Check if user role is allowed
        if obj.allowed_roles and user.role in obj.allowed_roles:
            return True
        
        # Admins can access all widgets
        if user.role == 'admin':
            return True
        
        return False
