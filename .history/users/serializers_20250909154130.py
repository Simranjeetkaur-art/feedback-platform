"""
Serializers for users app.
"""
from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from .models import User, UserProfile, Department, UserInvitation


class UserRegistrationSerializer(serializers.ModelSerializer):
    """
    Serializer for user registration.
    """
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = ('email', 'first_name', 'last_name', 'password', 'password_confirm', 'role', 'department', 'phone_number')
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match.")
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        # Use email as username since USERNAME_FIELD = 'email'
        validated_data['username'] = validated_data['email']
        # New users need admin approval unless they are admins
        if validated_data.get('role') != 'admin':
            validated_data['is_approved'] = False
            validated_data['is_active'] = False  # Inactive until approved
        user = User.objects.create_user(**validated_data)
        return user


class UserLoginSerializer(serializers.Serializer):
    """
    Serializer for user login.
    """
    email = serializers.EmailField()
    password = serializers.CharField()
    
    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')
        
        if email and password:
            user = authenticate(username=email, password=password)
            if not user:
                raise serializers.ValidationError('Invalid email or password.')
            if not user.is_active:
                raise serializers.ValidationError('User account is disabled.')
            if not user.is_approved:
                raise serializers.ValidationError('Your account is pending admin approval.')
            attrs['user'] = user
        else:
            raise serializers.ValidationError('Must include email and password.')
        
        return attrs


class UserSerializer(serializers.ModelSerializer):
    """
    Serializer for user data.
    """
    full_name = serializers.ReadOnlyField()
    manager_name = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ('id', 'email', 'first_name', 'last_name', 'full_name', 'role', 'department', 
                 'job_title', 'manager', 'manager_name', 'phone_number', 'is_active', 
                 'is_verified', 'created_at', 'last_activity')
        read_only_fields = ('id', 'created_at', 'last_activity')
    
    def get_manager_name(self, obj):
        return obj.manager.full_name if obj.manager else None


class UserProfileSerializer(serializers.ModelSerializer):
    """
    Serializer for user profile.
    """
    class Meta:
        model = UserProfile
        fields = ('bio', 'avatar', 'date_of_birth', 'employee_id', 'hire_date', 
                 'location', 'timezone', 'language', 'email_notifications', 'sms_notifications')
    
    def validate_employee_id(self, value):
        if value and UserProfile.objects.filter(employee_id=value).exclude(id=self.instance.id if self.instance else None).exists():
            raise serializers.ValidationError("Employee ID already exists.")
        return value


class UserDetailSerializer(serializers.ModelSerializer):
    """
    Detailed user serializer with profile information.
    """
    profile = UserProfileSerializer(read_only=True)
    full_name = serializers.ReadOnlyField()
    manager_name = serializers.SerializerMethodField()
    direct_reports_count = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ('id', 'email', 'first_name', 'last_name', 'full_name', 'role', 'department', 
                 'job_title', 'manager', 'manager_name', 'phone_number', 'is_active', 
                 'is_verified', 'created_at', 'last_activity', 'profile', 'direct_reports_count')
        read_only_fields = ('id', 'created_at', 'last_activity')
    
    def get_manager_name(self, obj):
        return obj.manager.full_name if obj.manager else None
    
    def get_direct_reports_count(self, obj):
        return obj.get_direct_reports().count()


class DepartmentSerializer(serializers.ModelSerializer):
    """
    Serializer for departments.
    """
    head_name = serializers.SerializerMethodField()
    parent_department_name = serializers.SerializerMethodField()
    employees_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Department
        fields = ('id', 'name', 'description', 'head', 'head_name', 'parent_department', 
                 'parent_department_name', 'employees_count', 'created_at')
        read_only_fields = ('id', 'created_at')
    
    def get_head_name(self, obj):
        return obj.head.full_name if obj.head else None
    
    def get_parent_department_name(self, obj):
        return obj.parent_department.name if obj.parent_department else None
    
    def get_employees_count(self, obj):
        return obj.get_all_employees().count()


class UserInvitationSerializer(serializers.ModelSerializer):
    """
    Serializer for user invitations.
    """
    invited_by_name = serializers.SerializerMethodField()
    is_expired = serializers.SerializerMethodField()
    
    class Meta:
        model = UserInvitation
        fields = ('id', 'email', 'first_name', 'last_name', 'role', 'department', 
                 'invited_by', 'invited_by_name', 'is_accepted', 'is_expired', 
                 'created_at', 'expires_at', 'accepted_at')
        read_only_fields = ('id', 'invited_by', 'created_at', 'accepted_at')
    
    def get_invited_by_name(self, obj):
        return obj.invited_by.full_name
    
    def get_is_expired(self, obj):
        return obj.is_expired()


class PasswordChangeSerializer(serializers.Serializer):
    """
    Serializer for password change.
    """
    old_password = serializers.CharField()
    new_password = serializers.CharField(validators=[validate_password])
    new_password_confirm = serializers.CharField()
    
    def validate_old_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError('Old password is incorrect.')
        return value
    
    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError("New passwords don't match.")
        return attrs


class PasswordResetSerializer(serializers.Serializer):
    """
    Serializer for password reset request.
    """
    email = serializers.EmailField()
    
    def validate_email(self, value):
        try:
            User.objects.get(email=value, is_active=True)
        except User.DoesNotExist:
            raise serializers.ValidationError('No active user found with this email address.')
        return value


class PasswordResetConfirmSerializer(serializers.Serializer):
    """
    Serializer for password reset confirmation.
    """
    token = serializers.CharField()
    new_password = serializers.CharField(validators=[validate_password])
    new_password_confirm = serializers.CharField()
    
    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError("Passwords don't match.")
        return attrs
