"""
Analytics models for the 360° feedback platform.
"""
from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone
import json

User = get_user_model()


class Report(models.Model):
    """
    Generated reports model.
    """
    class ReportType(models.TextChoices):
        INDIVIDUAL_360 = 'individual_360', 'Individual 360° Report'
        TEAM_SUMMARY = 'team_summary', 'Team Summary Report'
        ORGANIZATIONAL = 'organizational', 'Organizational Report'
        COMPARATIVE = 'comparative', 'Comparative Analysis'
        TREND_ANALYSIS = 'trend_analysis', 'Trend Analysis'
        CUSTOM = 'custom', 'Custom Report'
    
    class ReportStatus(models.TextChoices):
        GENERATING = 'generating', 'Generating'
        COMPLETED = 'completed', 'Completed'
        FAILED = 'failed', 'Failed'
    
    # Report details
    title = models.CharField(max_length=200)
    report_type = models.CharField(max_length=50, choices=ReportType.choices)
    survey = models.ForeignKey('surveys.Survey', on_delete=models.CASCADE, related_name='reports')
    
    # Report scope
    reviewee = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True, related_name='individual_reports')
    department = models.CharField(max_length=100, blank=True)
    
    # Report data
    report_data = models.JSONField(default=dict)
    insights = models.TextField(blank=True)
    recommendations = models.TextField(blank=True)
    
    # Status and metadata
    status = models.CharField(max_length=20, choices=ReportStatus.choices, default=ReportStatus.GENERATING)
    generated_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='generated_reports')
    
    # File storage
    pdf_file = models.FileField(upload_to='reports/pdf/', blank=True, null=True)
    excel_file = models.FileField(upload_to='reports/excel/', blank=True, null=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'reports'
        verbose_name = 'Report'
        verbose_name_plural = 'Reports'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.title} - {self.reviewee.full_name if self.reviewee else 'Organizational'}"


class CompetencyAnalysis(models.Model):
    """
    Competency analysis data for reports.
    """
    report = models.ForeignKey(Report, on_delete=models.CASCADE, related_name='competency_analyses')
    competency_name = models.CharField(max_length=100)
    competency_category = models.CharField(max_length=100, blank=True)
    
    # Scores by relationship type
    self_score = models.FloatField(null=True, blank=True)
    manager_score = models.FloatField(null=True, blank=True)
    peer_score = models.FloatField(null=True, blank=True)
    direct_report_score = models.FloatField(null=True, blank=True)
    external_score = models.FloatField(null=True, blank=True)
    
    # Aggregated scores
    average_score = models.FloatField()
    total_responses = models.PositiveIntegerField()
    
    # Analysis data
    strengths = models.JSONField(default=list, blank=True)
    development_areas = models.JSONField(default=list, blank=True)
    gap_analysis = models.JSONField(default=dict, blank=True)
    
    class Meta:
        db_table = 'competency_analyses'
        verbose_name = 'Competency Analysis'
        verbose_name_plural = 'Competency Analyses'
        unique_together = ['report', 'competency_name']
    
    def __str__(self):
        return f"{self.report.title} - {self.competency_name}"


class TrendData(models.Model):
    """
    Historical trend data for analytics.
    """
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='trend_data')
    survey = models.ForeignKey('surveys.Survey', on_delete=models.CASCADE, related_name='trend_data')
    competency_name = models.CharField(max_length=100)
    
    # Trend metrics
    score = models.FloatField()
    response_count = models.PositiveIntegerField()
    relationship_type = models.CharField(max_length=20)
    
    # Timestamps
    survey_date = models.DateTimeField()
    recorded_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'trend_data'
        verbose_name = 'Trend Data Point'
        verbose_name_plural = 'Trend Data'
        ordering = ['-survey_date']
    
    def __str__(self):
        return f"{self.user.full_name} - {self.competency_name} ({self.survey_date.strftime('%Y-%m-%d')})"


class DashboardWidget(models.Model):
    """
    Dashboard widget configuration.
    """
    class WidgetType(models.TextChoices):
        CHART = 'chart', 'Chart'
        METRIC = 'metric', 'Metric'
        TABLE = 'table', 'Table'
        TEXT = 'text', 'Text Block'
    
    class ChartType(models.TextChoices):
        BAR = 'bar', 'Bar Chart'
        LINE = 'line', 'Line Chart'
        PIE = 'pie', 'Pie Chart'
        RADAR = 'radar', 'Radar Chart'
        SCATTER = 'scatter', 'Scatter Plot'
    
    # Widget configuration
    name = models.CharField(max_length=100)
    widget_type = models.CharField(max_length=20, choices=WidgetType.choices)
    chart_type = models.CharField(max_length=20, choices=ChartType.choices, blank=True)
    
    # Data configuration
    data_source = models.CharField(max_length=100)  # e.g., 'survey_stats', 'competency_scores'
    data_config = models.JSONField(default=dict)
    
    # Display settings
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    position_x = models.PositiveIntegerField(default=0)
    position_y = models.PositiveIntegerField(default=0)
    width = models.PositiveIntegerField(default=4)
    height = models.PositiveIntegerField(default=3)
    
    # Access control
    is_public = models.BooleanField(default=False)
    allowed_roles = models.JSONField(default=list, blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'dashboard_widgets'
        verbose_name = 'Dashboard Widget'
        verbose_name_plural = 'Dashboard Widgets'
        ordering = ['position_y', 'position_x']
    
    def __str__(self):
        return self.name


class AnalyticsCache(models.Model):
    """
    Cache for expensive analytics calculations.
    """
    cache_key = models.CharField(max_length=200, unique=True)
    cache_data = models.JSONField()
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'analytics_cache'
        verbose_name = 'Analytics Cache'
        verbose_name_plural = 'Analytics Cache'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Cache: {self.cache_key}"
    
    def is_expired(self):
        """Check if cache has expired."""
        return timezone.now() > self.expires_at
