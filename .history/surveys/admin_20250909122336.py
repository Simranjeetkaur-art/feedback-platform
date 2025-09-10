"""
Admin configuration for surveys app.
"""
from django.contrib import admin
from django.utils.html import format_html
from .models import Survey, Question, SurveyAssignment, Response, SurveyTemplate, QuestionLibrary


@admin.register(Survey)
class SurveyAdmin(admin.ModelAdmin):
    """
    Survey admin with enhanced functionality.
    """
    list_display = ('title', 'survey_type', 'status', 'creator', 'start_date', 'end_date', 'completion_rate_display')
    list_filter = ('survey_type', 'status', 'is_anonymous', 'created_at')
    search_fields = ('title', 'description', 'creator__email', 'creator__first_name', 'creator__last_name')
    raw_id_fields = ('creator',)
    readonly_fields = ('created_at', 'updated_at', 'completion_rate_display')
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('title', 'description', 'survey_type', 'creator')
        }),
        ('Settings', {
            'fields': ('status', 'is_anonymous', 'allow_self_review', 'allow_peer_review',
                      'allow_manager_review', 'allow_direct_report_review')
        }),
        ('Timing', {
            'fields': ('start_date', 'end_date')
        }),
        ('Configuration', {
            'fields': ('min_reviewers_per_category', 'max_reviewers_per_category', 'reminder_settings'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def completion_rate_display(self, obj):
        rate = obj.get_completion_rate()
        color = 'green' if rate >= 80 else 'orange' if rate >= 50 else 'red'
        return format_html(
            '<span style="color: {};">{:.1f}%</span>',
            color, rate
        )
    completion_rate_display.short_description = 'Completion Rate'


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    """
    Question admin.
    """
    list_display = ('survey', 'question_text_short', 'question_type', 'is_required', 'order_index')
    list_filter = ('question_type', 'is_required', 'is_competency_based', 'survey__survey_type')
    search_fields = ('question_text', 'survey__title')
    raw_id_fields = ('survey',)
    ordering = ('survey', 'order_index')
    
    def question_text_short(self, obj):
        return obj.question_text[:50] + '...' if len(obj.question_text) > 50 else obj.question_text
    question_text_short.short_description = 'Question Text'


@admin.register(SurveyAssignment)
class SurveyAssignmentAdmin(admin.ModelAdmin):
    """
    Survey Assignment admin.
    """
    list_display = ('survey', 'reviewee', 'reviewer', 'relationship_type', 'status', 'assigned_at', 'progress_display')
    list_filter = ('status', 'relationship_type', 'assigned_at', 'survey__survey_type')
    search_fields = ('survey__title', 'reviewee__email', 'reviewer__email')
    raw_id_fields = ('survey', 'reviewee', 'reviewer')
    readonly_fields = ('assigned_at', 'started_at', 'completed_at', 'declined_at', 'progress_display')
    
    fieldsets = (
        ('Assignment Details', {
            'fields': ('survey', 'reviewee', 'reviewer', 'relationship_type')
        }),
        ('Status', {
            'fields': ('status', 'decline_reason')
        }),
        ('Timing', {
            'fields': ('assigned_at', 'started_at', 'completed_at', 'declined_at'),
            'classes': ('collapse',)
        }),
        ('Reminders', {
            'fields': ('last_reminder_sent', 'reminder_count'),
            'classes': ('collapse',)
        }),
    )
    
    def progress_display(self, obj):
        progress = obj.get_progress_percentage()
        color = 'green' if progress >= 80 else 'orange' if progress >= 50 else 'red'
        return format_html(
            '<span style="color: {};">{:.1f}%</span>',
            color, progress
        )
    progress_display.short_description = 'Progress'


@admin.register(Response)
class ResponseAdmin(admin.ModelAdmin):
    """
    Response admin.
    """
    list_display = ('survey_assignment', 'question_short', 'answer_preview', 'submitted_at')
    list_filter = ('submitted_at', 'question__question_type')
    search_fields = ('survey_assignment__survey__title', 'question__question_text', 'answer_text')
    raw_id_fields = ('survey_assignment', 'question')
    readonly_fields = ('submitted_at', 'updated_at')
    
    def question_short(self, obj):
        return obj.question.question_text[:30] + '...' if len(obj.question.question_text) > 30 else obj.question.question_text
    question_short.short_description = 'Question'
    
    def answer_preview(self, obj):
        if obj.answer_text:
            return obj.answer_text[:50] + '...' if len(obj.answer_text) > 50 else obj.answer_text
        elif obj.answer_value:
            return str(obj.answer_value)
        return '-'
    answer_preview.short_description = 'Answer'


@admin.register(SurveyTemplate)
class SurveyTemplateAdmin(admin.ModelAdmin):
    """
    Survey Template admin.
    """
    list_display = ('name', 'category', 'is_public', 'usage_count', 'created_by', 'created_at')
    list_filter = ('category', 'is_public', 'created_at')
    search_fields = ('name', 'description')
    raw_id_fields = ('created_by',)
    readonly_fields = ('usage_count', 'created_at', 'updated_at')


@admin.register(QuestionLibrary)
class QuestionLibraryAdmin(admin.ModelAdmin):
    """
    Question Library admin.
    """
    list_display = ('question_text_short', 'question_type', 'category', 'usage_count', 'created_by', 'created_at')
    list_filter = ('question_type', 'category', 'is_competency_based', 'created_at')
    search_fields = ('question_text',)
    raw_id_fields = ('created_by',)
    readonly_fields = ('usage_count', 'created_at', 'updated_at')
    
    def question_text_short(self, obj):
        return obj.question_text[:50] + '...' if len(obj.question_text) > 50 else obj.question_text
    question_text_short.short_description = 'Question Text'
