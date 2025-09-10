"""
URL configuration for surveys app.
"""
from django.urls import path, include
from . import views

app_name = 'surveys'

urlpatterns = [
    # Survey endpoints
    path('', views.SurveyListView.as_view(), name='survey-list'),
    path('my-surveys/', views.MySurveyListView.as_view(), name='my-surveys'),
    path('<int:pk>/', views.SurveyDetailView.as_view(), name='survey-detail'),
    path('<int:survey_id>/stats/', views.survey_stats, name='survey-stats'),
    
    # Question endpoints
    path('<int:survey_id>/questions/', views.QuestionListView.as_view(), name='question-list'),
    path('<int:survey_id>/questions/<int:pk>/', views.QuestionDetailView.as_view(), name='question-detail'),
    path('<int:survey_id>/questions/<int:question_id>/stats/', views.question_stats, name='question-stats'),
    
    # Assignment endpoints
    path('<int:survey_id>/assignments/', views.SurveyAssignmentListView.as_view(), name='assignment-list'),
    path('<int:survey_id>/assignments/bulk/', views.BulkAssignmentView.as_view(), name='bulk-assignment'),
    path('assignments/<int:pk>/', views.SurveyAssignmentDetailView.as_view(), name='assignment-detail'),
    path('assignments/<int:assignment_id>/remind/', views.send_reminder, name='send-reminder'),
    path('assignments/<int:assignment_id>/complete/', views.complete_assignment, name='complete-assignment'),
    
    # Response endpoints
    path('assignments/<int:assignment_id>/responses/', views.ResponseListView.as_view(), name='response-list'),
    path('assignments/<int:assignment_id>/responses/<int:pk>/', views.ResponseDetailView.as_view(), name='response-detail'),
    
    # Template endpoints
    path('templates/', views.SurveyTemplateListView.as_view(), name='template-list'),
    path('templates/<int:pk>/', views.SurveyTemplateDetailView.as_view(), name='template-detail'),
    path('templates/<int:template_id>/create-survey/', views.CreateSurveyFromTemplateView.as_view(), name='create-from-template'),
    
    # Question library endpoints
    path('question-library/', views.QuestionLibraryListView.as_view(), name='question-library-list'),
    path('question-library/<int:pk>/', views.QuestionLibraryDetailView.as_view(), name='question-library-detail'),
]
