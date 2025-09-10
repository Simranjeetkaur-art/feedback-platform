"""
Admin configuration for users app.
"""
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.html import format_html
from .models import User, UserProfile, Department, UserInvitation


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """
    Custom User admin with enhanced functionality.
    """
    list_display = ('email', 'full_name', 'role', 'department', 'is_active', 'is_verified', 'created_at')
    list_filter = ('role', 'department', 'is_active', 'is_verified', 'created_at')
    search_fields = ('email', 'first_name', 'last_name', 'department')
    ordering = ('-created_at',)
    
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal info', {'fields': ('first_name', 'last_name', 'phone_number')}),
        ('Organization', {'fields': ('role', 'department', 'job_title', 'manager')}),
        ('Permissions', {'fields': ('is_active', 'is_verified', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Important dates', {'fields': ('last_login', 'date_joined', 'last_activity')}),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'first_name', 'last_name', 'password1', 'password2', 'role', 'department'),
        }),
    )
    
    readonly_fields = ('last_login', 'date_joined', 'last_activity')
    
    def full_name(self, obj):
        return obj.full_name
    full_name.short_description = 'Full Name'


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    """
    User Profile admin.
    """
    list_display = ('user', 'employee_id', 'hire_date', 'location')
    list_filter = ('location', 'language', 'email_notifications')
    search_fields = ('user__email', 'user__first_name', 'user__last_name', 'employee_id')
    raw_id_fields = ('user',)


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    """
    Department admin.
    """
    list_display = ('name', 'head', 'parent_department', 'created_at')
    list_filter = ('parent_department', 'created_at')
    search_fields = ('name', 'description')
    raw_id_fields = ('head', 'parent_department')


@admin.register(UserInvitation)
class UserInvitationAdmin(admin.ModelAdmin):
    """
    User Invitation admin.
    """
    list_display = ('email', 'full_name', 'role', 'invited_by', 'is_accepted', 'created_at', 'expires_at')
    list_filter = ('role', 'is_accepted', 'created_at')
    search_fields = ('email', 'first_name', 'last_name')
    raw_id_fields = ('invited_by',)
    readonly_fields = ('token', 'created_at', 'accepted_at')
    
    def full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}"
    full_name.short_description = 'Full Name'
