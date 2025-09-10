"""
Custom permissions for surveys app.
"""
from rest_framework import permissions


class CanManageSurvey(permissions.BasePermission):
    """
    Permission to manage surveys (create, update, delete).
    """
    
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['admin', 'hr_manager']
    
    def has_object_permission(self, request, view, obj):
        # Admins and HR managers can manage all surveys
        if request.user.role in ['admin', 'hr_manager']:
            return True
        
        # Survey creators can manage their own surveys
        return obj.creator == request.user


class CanViewSurvey(permissions.BasePermission):
    """
    Permission to view survey data and statistics.
    """
    
    def has_permission(self, request, view):
        return request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        # Admins and HR managers can view all surveys
        if request.user.role in ['admin', 'hr_manager']:
            return True
        
        # Survey creators can view their own surveys
        if obj.creator == request.user:
            return True
        
        # Users can view surveys they are assigned to
        return obj.survey_assignments.filter(
            reviewer=request.user
        ).exists() or obj.survey_assignments.filter(
            reviewee=request.user
        ).exists()


class CanRespondToSurvey(permissions.BasePermission):
    """
    Permission to respond to survey assignments.
    """
    
    def has_permission(self, request, view):
        return request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        # Check if user is the reviewer for this assignment
        if hasattr(obj, 'reviewer'):
            return obj.reviewer == request.user
        
        # For responses, check the survey assignment
        if hasattr(obj, 'survey_assignment'):
            return obj.survey_assignment.reviewer == request.user
        
        return False


class CanViewSurveyResults(permissions.BasePermission):
    """
    Permission to view survey results and reports.
    """
    
    def has_permission(self, request, view):
        return request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        # Admins and HR managers can view all results
        if request.user.role in ['admin', 'hr_manager']:
            return True
        
        # Survey creators can view results of their surveys
        if hasattr(obj, 'creator'):
            return obj.creator == request.user
        
        # Users can view their own results
        if hasattr(obj, 'reviewee'):
            return obj.reviewee == request.user
        
        return False


class CanAssignSurvey(permissions.BasePermission):
    """
    Permission to assign surveys to users.
    """
    
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['admin', 'hr_manager']
    
    def has_object_permission(self, request, view, obj):
        # Admins and HR managers can assign all surveys
        if request.user.role in ['admin', 'hr_manager']:
            return True
        
        # Survey creators can assign their own surveys
        return obj.creator == request.user
