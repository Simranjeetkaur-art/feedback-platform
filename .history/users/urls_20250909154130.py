"""
URL configuration for users app.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

app_name = 'users'

urlpatterns = [
    # Authentication endpoints
    path('register/', views.UserRegistrationView.as_view(), name='user-register'),
    path('login/', views.UserLoginView.as_view(), name='user-login'),
    path('logout/', views.UserLogoutView.as_view(), name='user-logout'),
    path('password/change/', views.PasswordChangeView.as_view(), name='password-change'),
    path('password/reset/', views.PasswordResetView.as_view(), name='password-reset'),
    
    # User management endpoints
    path('profile/', views.UserProfileView.as_view(), name='user-profile'),
    path('profile/update/', views.UserProfileUpdateView.as_view(), name='user-profile-update'),
    path('list/', views.UserListView.as_view(), name='user-list'),
    path('<int:pk>/', views.UserDetailView.as_view(), name='user-detail'),
    path('stats/', views.user_stats, name='user-stats'),
    
    # Admin approval endpoints
    path('pending/', views.PendingUsersView.as_view(), name='pending-users'),
    path('<int:user_id>/approve/', views.ApproveUserView.as_view(), name='approve-user'),
    path('<int:user_id>/reject/', views.RejectUserView.as_view(), name='reject-user'),
    
    # Department endpoints
    path('departments/', views.DepartmentListView.as_view(), name='department-list'),
    path('departments/<int:pk>/', views.DepartmentDetailView.as_view(), name='department-detail'),
    
    # Invitation endpoints
    path('invitations/', views.UserInvitationListView.as_view(), name='invitation-list'),
    path('invitations/create/', views.UserInvitationView.as_view(), name='invitation-create'),
    path('accept-invitation/<str:token>/', views.accept_invitation, name='accept-invitation'),
]
