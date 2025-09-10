"""
User models for the 360° feedback platform.
"""
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.core.validators import RegexValidator
from django.utils import timezone


class User(AbstractUser):
    """
    Custom User model extending Django's AbstractUser.
    Supports role-based access control and organizational hierarchy.
    """
    
    class Role(models.TextChoices):
        ADMIN = 'admin', 'Administrator'
        HR_MANAGER = 'hr_manager', 'HR Manager'
        MANAGER = 'manager', 'Manager'
        EMPLOYEE = 'employee', 'Employee'
        REVIEWER = 'reviewer', 'Reviewer'
    
    # Basic user information
    email = models.EmailField(unique=True)
    first_name = models.CharField(max_length=150)
    last_name = models.CharField(max_length=150)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.EMPLOYEE)
    
    # Organizational information
    department = models.CharField(max_length=100, blank=True)
    job_title = models.CharField(max_length=100, blank=True)
    manager = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='direct_reports')
    
    # Contact information
    phone_regex = RegexValidator(regex=r'^\+?1?\d{9,15}$', message="Phone number must be entered in the format: '+999999999'. Up to 15 digits allowed.")
    phone_number = models.CharField(validators=[phone_regex], max_length=17, blank=True)
    
    # Account status
    is_active = models.BooleanField(default=True)
    is_verified = models.BooleanField(default=False)
    is_approved = models.BooleanField(default=False, help_text="Whether the user has been approved by an admin")
    last_login_ip = models.GenericIPAddressField(null=True, blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_activity = models.DateTimeField(default=timezone.now)
    
    # Override username field to use email
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']
    
    class Meta:
        db_table = 'users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.email})"
    
    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"
    
    def get_direct_reports(self):
        """Get all direct reports for this user."""
        return self.direct_reports.filter(is_active=True)
    
    def get_peers(self):
        """Get peers (users with same manager)."""
        if self.manager:
            return User.objects.filter(manager=self.manager, is_active=True).exclude(id=self.id)
        return User.objects.none()
    
    def get_organization_hierarchy(self):
        """Get the organizational hierarchy for this user."""
        hierarchy = []
        current_user = self
        
        # Go up the hierarchy
        while current_user.manager:
            hierarchy.append(current_user.manager)
            current_user = current_user.manager
        
        return hierarchy
    
    def can_manage_user(self, user):
        """Check if this user can manage another user."""
        if self.role == User.Role.ADMIN:
            return True
        if self.role == User.Role.HR_MANAGER:
            return True
        if self.manager == user:
            return True
        return False
    
    def update_last_activity(self):
        """Update the last activity timestamp."""
        self.last_activity = timezone.now()
        self.save(update_fields=['last_activity'])


class UserProfile(models.Model):
    """
    Extended user profile information.
    """
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    
    # Personal information
    bio = models.TextField(blank=True, max_length=500)
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    date_of_birth = models.DateField(null=True, blank=True)
    
    # Professional information
    employee_id = models.CharField(max_length=50, blank=True, null=True, unique=True)
    hire_date = models.DateField(null=True, blank=True)
    location = models.CharField(max_length=100, blank=True)
    timezone = models.CharField(max_length=50, default='UTC')
    
    # Preferences
    language = models.CharField(max_length=10, default='en')
    email_notifications = models.BooleanField(default=True)
    sms_notifications = models.BooleanField(default=False)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'user_profiles'
        verbose_name = 'User Profile'
        verbose_name_plural = 'User Profiles'
    
    def __str__(self):
        return f"{self.user.full_name} Profile"


class Department(models.Model):
    """
    Department model for organizational structure.
    """
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    head = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='headed_departments')
    parent_department = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='sub_departments')
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'departments'
        verbose_name = 'Department'
        verbose_name_plural = 'Departments'
        ordering = ['name']
    
    def __str__(self):
        return self.name
    
    def get_all_employees(self):
        """Get all employees in this department and sub-departments."""
        employees = User.objects.filter(department=self.name, is_active=True)
        
        # Include employees from sub-departments
        for sub_dept in self.sub_departments.all():
            employees = employees.union(sub_dept.get_all_employees())
        
        return employees


class UserInvitation(models.Model):
    """
    Model for managing user invitations.
    """
    email = models.EmailField()
    first_name = models.CharField(max_length=150)
    last_name = models.CharField(max_length=150)
    role = models.CharField(max_length=20, choices=User.Role.choices)
    department = models.CharField(max_length=100, blank=True)
    invited_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_invitations')
    
    # Invitation status
    token = models.CharField(max_length=100, unique=True)
    is_accepted = models.BooleanField(default=False)
    expires_at = models.DateTimeField()
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    accepted_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'user_invitations'
        verbose_name = 'User Invitation'
        verbose_name_plural = 'User Invitations'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Invitation for {self.first_name} {self.last_name} ({self.email})"
    
    def is_expired(self):
        """Check if the invitation has expired."""
        return timezone.now() > self.expires_at
    
    def accept(self):
        """Mark the invitation as accepted."""
        self.is_accepted = True
        self.accepted_at = timezone.now()
        self.save()
