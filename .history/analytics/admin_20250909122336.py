"""
Admin configuration for analytics app.
"""
from django.contrib import admin
from django.utils.html import format_html
from .models import Report, CompetencyAnalysis, TrendData, DashboardWidget, AnalyticsCache


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    """
    Report admin with enhanced functionality.
    """
    list_display = ('title', 'report_type', 'survey', 'reviewee', 'status', 'generated_by', 'created_at')
    list_filter = ('report_type', 'status', 'created_at')
    search_fields = ('title', 'survey__title', 'reviewee__email', 'generated_by__email')
    raw_id_fields = ('survey', 'reviewee', 'generated_by')
    readonly_fields = ('created_at', 'completed_at', 'status_display')
    
    fieldsets = (
        ('Report Information', {
            'fields': ('title', 'report_type', 'survey', 'reviewee', 'department')
        }),
        ('Status', {
            'fields': ('status', 'status_display', 'generated_by')
        }),
        ('Content', {
            'fields': ('insights', 'recommendations'),
            'classes': ('collapse',)
        }),
        ('Files', {
            'fields': ('pdf_file', 'excel_file'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'completed_at'),
            'classes': ('collapse',)
        }),
    )
    
    def status_display(self, obj):
        color_map = {
            'generating': 'orange',
            'completed': 'green',
            'failed': 'red'
        }
        color = color_map.get(obj.status, 'black')
        return format_html(
            '<span style="color: {};">{}</span>',
            color, obj.get_status_display()
        )
    status_display.short_description = 'Status'


@admin.register(CompetencyAnalysis)
class CompetencyAnalysisAdmin(admin.ModelAdmin):
    """
    Competency Analysis admin.
    """
    list_display = ('report', 'competency_name', 'average_score', 'total_responses')
    list_filter = ('competency_category', 'report__report_type')
    search_fields = ('competency_name', 'report__title')
    raw_id_fields = ('report',)
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('report', 'competency_name', 'competency_category')
        }),
        ('Scores by Relationship', {
            'fields': ('self_score', 'manager_score', 'peer_score', 'direct_report_score', 'external_score'),
            'classes': ('collapse',)
        }),
        ('Aggregated Data', {
            'fields': ('average_score', 'total_responses')
        }),
        ('Analysis', {
            'fields': ('strengths', 'development_areas', 'gap_analysis'),
            'classes': ('collapse',)
        }),
    )


@admin.register(TrendData)
class TrendDataAdmin(admin.ModelAdmin):
    """
    Trend Data admin.
    """
    list_display = ('user', 'survey', 'competency_name', 'score', 'relationship_type', 'survey_date')
    list_filter = ('relationship_type', 'survey_date', 'recorded_at')
    search_fields = ('user__email', 'survey__title', 'competency_name')
    raw_id_fields = ('user', 'survey')
    readonly_fields = ('recorded_at',)


@admin.register(DashboardWidget)
class DashboardWidgetAdmin(admin.ModelAdmin):
    """
    Dashboard Widget admin.
    """
    list_display = ('name', 'widget_type', 'chart_type', 'is_public', 'position_x', 'position_y')
    list_filter = ('widget_type', 'chart_type', 'is_public')
    search_fields = ('name', 'title', 'description')
    
    fieldsets = (
        ('Widget Configuration', {
            'fields': ('name', 'widget_type', 'chart_type', 'title', 'description')
        }),
        ('Data Configuration', {
            'fields': ('data_source', 'data_config'),
            'classes': ('collapse',)
        }),
        ('Display Settings', {
            'fields': ('position_x', 'position_y', 'width', 'height')
        }),
        ('Access Control', {
            'fields': ('is_public', 'allowed_roles'),
            'classes': ('collapse',)
        }),
    )


@admin.register(AnalyticsCache)
class AnalyticsCacheAdmin(admin.ModelAdmin):
    """
    Analytics Cache admin.
    """
    list_display = ('cache_key', 'expires_at', 'is_expired_display', 'created_at')
    list_filter = ('expires_at', 'created_at')
    search_fields = ('cache_key',)
    readonly_fields = ('cache_key', 'created_at', 'is_expired_display')
    
    def is_expired_display(self, obj):
        if obj.is_expired():
            return format_html('<span style="color: red;">Expired</span>')
        else:
            return format_html('<span style="color: green;">Valid</span>')
    is_expired_display.short_description = 'Status'
