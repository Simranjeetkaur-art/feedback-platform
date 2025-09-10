"""
Views for users app.
"""
from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken
from django.contrib.auth import authenticate
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings
import secrets
import string

from .models import User, UserProfile, Department, UserInvitation
from .serializers import (
    UserRegistrationSerializer, UserLoginSerializer, UserSerializer, 
    UserDetailSerializer, UserProfileSerializer, DepartmentSerializer,
    UserInvitationSerializer, PasswordChangeSerializer, PasswordResetSerializer,
    PasswordResetConfirmSerializer
)
from .permissions import IsOwnerOrAdmin, IsHRManagerOrAdmin


class UserRegistrationView(generics.CreateAPIView):
    """
    User registration endpoint.
    """
    queryset = User.objects.all()
    serializer_class = UserRegistrationSerializer
    permission_classes = [permissions.AllowAny]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        # Check if user needs approval
        if not user.is_approved:
            return Response({
                'message': 'Registration successful! Your account is pending admin approval. You will receive an email once your account is approved.',
                'user': UserSerializer(user).data,
                'requires_approval': True
            }, status=status.HTTP_201_CREATED)
        
        # Generate JWT tokens for approved users (admins)
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_201_CREATED)


class UserLoginView(APIView):
    """
    User login endpoint.
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        user = serializer.validated_data['user']
        user.update_last_activity()
        
        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        })


class UserLogoutView(APIView):
    """
    User logout endpoint.
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        try:
            refresh_token = request.data.get("refresh_token")
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            return Response({"message": "Successfully logged out."}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": "Invalid token."}, status=status.HTTP_400_BAD_REQUEST)


class UserProfileView(generics.RetrieveUpdateAPIView):
    """
    User profile view and update.
    """
    serializer_class = UserDetailSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]
    
    def get_object(self):
        return self.request.user


class UserProfileUpdateView(generics.UpdateAPIView):
    """
    Update user profile information.
    """
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]
    
    def get_object(self):
        profile, created = UserProfile.objects.get_or_create(user=self.request.user)
        return profile


class UserListView(generics.ListAPIView):
    """
    List all users (for admin/HR managers).
    """
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated, IsHRManagerOrAdmin]
    
    def get_queryset(self):
        queryset = User.objects.filter(is_active=True)
        
        # Filter by department if provided
        department = self.request.query_params.get('department')
        if department:
            queryset = queryset.filter(department=department)
        
        # Filter by role if provided
        role = self.request.query_params.get('role')
        if role:
            queryset = queryset.filter(role=role)
        
        return queryset.order_by('-created_at')


class UserDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Retrieve, update, or delete a user.
    """
    serializer_class = UserDetailSerializer
    permission_classes = [permissions.IsAuthenticated, IsHRManagerOrAdmin]
    
    def get_queryset(self):
        return User.objects.filter(is_active=True)


class DepartmentListView(generics.ListCreateAPIView):
    """
    List and create departments.
    """
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [permissions.IsAuthenticated, IsHRManagerOrAdmin]


class DepartmentDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Retrieve, update, or delete a department.
    """
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [permissions.IsAuthenticated, IsHRManagerOrAdmin]


class UserInvitationView(generics.CreateAPIView):
    """
    Create user invitation.
    """
    serializer_class = UserInvitationSerializer
    permission_classes = [permissions.IsAuthenticated, IsHRManagerOrAdmin]
    
    def perform_create(self, serializer):
        # Generate secure token
        token = ''.join(secrets.choice(string.ascii_letters + string.digits) for _ in range(32))
        
        # Set expiration (7 days from now)
        expires_at = timezone.now() + timezone.timedelta(days=7)
        
        serializer.save(
            invited_by=self.request.user,
            token=token,
            expires_at=expires_at
        )
        
        # Send invitation email
        self.send_invitation_email(serializer.instance)
    
    def send_invitation_email(self, invitation):
        """Send invitation email to the user."""
        subject = 'Invitation to join 360° Feedback Platform'
        message = f"""
        Hello {invitation.first_name},
        
        You have been invited to join the 360° Feedback Platform by {invitation.invited_by.full_name}.
        
        Please click the link below to accept the invitation and create your account:
        {settings.FRONTEND_URL}/accept-invitation/{invitation.token}
        
        This invitation will expire on {invitation.expires_at.strftime('%B %d, %Y at %I:%M %p')}.
        
        Best regards,
        The 360° Feedback Team
        """
        
        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL,
            [invitation.email],
            fail_silently=False,
        )


class UserInvitationListView(generics.ListAPIView):
    """
    List user invitations.
    """
    serializer_class = UserInvitationSerializer
    permission_classes = [permissions.IsAuthenticated, IsHRManagerOrAdmin]
    
    def get_queryset(self):
        return UserInvitation.objects.filter(invited_by=self.request.user).order_by('-created_at')


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def accept_invitation(request, token):
    """
    Accept user invitation and create account.
    """
    try:
        invitation = UserInvitation.objects.get(token=token, is_accepted=False)
    except UserInvitation.DoesNotExist:
        return Response({'error': 'Invalid or expired invitation.'}, status=status.HTTP_400_BAD_REQUEST)
    
    if invitation.is_expired():
        return Response({'error': 'Invitation has expired.'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Create user account
    user = User.objects.create_user(
        email=invitation.email,
        first_name=invitation.first_name,
        last_name=invitation.last_name,
        role=invitation.role,
        department=invitation.department,
        is_verified=True
    )
    
    # Mark invitation as accepted
    invitation.accept()
    
    # Generate JWT tokens
    refresh = RefreshToken.for_user(user)
    
    return Response({
        'user': UserSerializer(user).data,
        'tokens': {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }
    })


class PasswordChangeView(APIView):
    """
    Change user password.
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = PasswordChangeSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        
        user = request.user
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        
        return Response({'message': 'Password changed successfully.'})


class PasswordResetView(APIView):
    """
    Request password reset.
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = PasswordResetSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        email = serializer.validated_data['email']
        user = User.objects.get(email=email, is_active=True)
        
        # Generate reset token
        token = ''.join(secrets.choice(string.ascii_letters + string.digits) for _ in range(32))
        
        # Store token in user session or create a separate model for reset tokens
        # For simplicity, we'll use a simple approach here
        
        # Send reset email
        subject = 'Password Reset Request'
        message = f"""
        Hello {user.first_name},
        
        You have requested to reset your password for the 360° Feedback Platform.
        
        Please click the link below to reset your password:
        {settings.FRONTEND_URL}/reset-password/{token}
        
        If you did not request this password reset, please ignore this email.
        
        Best regards,
        The 360° Feedback Team
        """
        
        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL,
            [email],
            fail_silently=False,
        )
        
        return Response({'message': 'Password reset email sent.'})


class PendingUsersView(generics.ListAPIView):
    """
    List users pending admin approval.
    """
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated, IsHRManagerOrAdmin]
    
    def get_queryset(self):
        return User.objects.filter(is_approved=False, is_active=False).order_by('-created_at')


class ApproveUserView(APIView):
    """
    Approve a user registration.
    """
    permission_classes = [permissions.IsAuthenticated, IsHRManagerOrAdmin]
    
    def post(self, request, user_id):
        try:
            user = User.objects.get(id=user_id, is_approved=False)
            user.is_approved = True
            user.is_active = True
            user.save()
            
            # Send approval email
            subject = 'Account Approved - 360° Feedback Platform'
            message = f"""
            Hello {user.first_name},
            
            Your account registration for the 360° Feedback Platform has been approved!
            
            You can now log in to the platform using your email and password:
            {settings.FRONTEND_URL}/login
            
            Welcome to the team!
            
            Best regards,
            The 360° Feedback Team
            """
            
            send_mail(
                subject,
                message,
                settings.DEFAULT_FROM_EMAIL,
                [user.email],
                fail_silently=False,
            )
            
            return Response({
                'message': 'User approved successfully.',
                'user': UserSerializer(user).data
            }, status=status.HTTP_200_OK)
            
        except User.DoesNotExist:
            return Response({'error': 'User not found or already approved.'}, status=status.HTTP_404_NOT_FOUND)


class RejectUserView(APIView):
    """
    Reject a user registration.
    """
    permission_classes = [permissions.IsAuthenticated, IsHRManagerOrAdmin]
    
    def post(self, request, user_id):
        try:
            user = User.objects.get(id=user_id, is_approved=False)
            reason = request.data.get('reason', 'Your registration was not approved.')
            
            # Send rejection email
            subject = 'Account Registration - 360° Feedback Platform'
            message = f"""
            Hello {user.first_name},
            
            Thank you for your interest in the 360° Feedback Platform.
            
            Unfortunately, your account registration could not be approved at this time.
            
            Reason: {reason}
            
            If you have any questions, please contact our support team.
            
            Best regards,
            The 360° Feedback Team
            """
            
            send_mail(
                subject,
                message,
                settings.DEFAULT_FROM_EMAIL,
                [user.email],
                fail_silently=False,
            )
            
            # Delete the user account
            user.delete()
            
            return Response({'message': 'User registration rejected.'}, status=status.HTTP_200_OK)
            
        except User.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_stats(request):
    """
    Get user statistics for dashboard.
    """
    user = request.user
    
    stats = {
        'total_users': User.objects.filter(is_active=True).count(),
        'users_by_role': {},
        'users_by_department': {},
        'recent_registrations': User.objects.filter(is_active=True).order_by('-created_at')[:5].count(),
    }
    
    # Users by role
    for role, _ in User.Role.choices:
        stats['users_by_role'][role] = User.objects.filter(role=role, is_active=True).count()
    
    # Users by department
    departments = User.objects.filter(is_active=True).values_list('department', flat=True).distinct()
    for dept in departments:
        if dept:
            stats['users_by_department'][dept] = User.objects.filter(department=dept, is_active=True).count()
    
    return Response(stats)
