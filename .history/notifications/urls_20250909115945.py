"""
URL configuration for notifications app.
"""
from django.urls import path, include
from . import views

app_name = 'notifications'

urlpatterns = [
    path('', views.NotificationListView.as_view(), name='notification-list'),
    path('<int:pk>/', views.NotificationDetailView.as_view(), name='notification-detail'),
    path('mark-all-read/', views.mark_all_read, name='mark-all-read'),
    path('preferences/', views.NotificationPreferenceView.as_view(), name='notification-preferences'),
    path('templates/', views.EmailTemplateListView.as_view(), name='email-template-list'),
    path('templates/<int:pk>/', views.EmailTemplateDetailView.as_view(), name='email-template-detail'),
]
