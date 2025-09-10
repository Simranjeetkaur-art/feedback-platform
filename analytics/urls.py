"""
URL configuration for analytics app.
"""
from django.urls import path, include
from . import views

app_name = 'analytics'

urlpatterns = [
    # Report endpoints
    path('reports/', views.ReportListView.as_view(), name='report-list'),
    path('reports/<int:pk>/', views.ReportDetailView.as_view(), name='report-detail'),
    path('reports/generate/', views.GenerateReportView.as_view(), name='generate-report'),
    
    # Analytics endpoints
    path('surveys/<int:survey_id>/', views.survey_analytics, name='survey-analytics'),
    path('users/<int:user_id>/', views.individual_analytics, name='individual-analytics'),
    path('organizational/', views.organizational_analytics, name='organizational-analytics'),
    path('dashboard/', views.dashboard_data, name='dashboard-data'),
    
    # Widget endpoints
    path('widgets/', views.DashboardWidgetListView.as_view(), name='widget-list'),
    path('widgets/<int:pk>/', views.DashboardWidgetDetailView.as_view(), name='widget-detail'),
    path('widgets/<int:widget_id>/data/', views.widget_data, name='widget-data'),
    
    # Data visualization endpoints
    path('users/<int:user_id>/radar/<int:survey_id>/', views.competency_radar_data, name='competency-radar'),
    path('users/<int:user_id>/trends/', views.trend_analysis, name='trend-analysis'),
    path('surveys/<int:survey_id>/heatmap/', views.heatmap_data, name='heatmap-data'),
    
    # Export endpoints
    path('export/', views.export_data, name='export-data'),
    
    # Metrics endpoints
    path('participation/', views.participation_metrics, name='participation-metrics'),
]
