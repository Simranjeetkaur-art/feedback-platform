"""
Serializers for analytics app.
"""
from rest_framework import serializers
from .models import Report, CompetencyAnalysis, TrendData, DashboardWidget, AnalyticsCache


class CompetencyAnalysisSerializer(serializers.ModelSerializer):
    """
    Serializer for competency analysis.
    """
    class Meta:
        model = CompetencyAnalysis
        fields = ('id', 'competency_name', 'competency_category', 'self_score',
                 'manager_score', 'peer_score', 'direct_report_score', 'external_score',
                 'average_score', 'total_responses', 'strengths', 'development_areas',
                 'gap_analysis')


class ReportSerializer(serializers.ModelSerializer):
    """
    Serializer for reports.
    """
    competency_analyses = CompetencyAnalysisSerializer(many=True, read_only=True)
    reviewee_name = serializers.SerializerMethodField()
    generated_by_name = serializers.SerializerMethodField()
    
    class Meta:
        model = Report
        fields = ('id', 'title', 'report_type', 'survey', 'reviewee', 'reviewee_name',
                 'department', 'report_data', 'insights', 'recommendations', 'status',
                 'generated_by', 'generated_by_name', 'pdf_file', 'excel_file',
                 'created_at', 'completed_at', 'competency_analyses')
        read_only_fields = ('id', 'created_at', 'completed_at')
    
    def get_reviewee_name(self, obj):
        return obj.reviewee.full_name if obj.reviewee else None
    
    def get_generated_by_name(self, obj):
        return obj.generated_by.full_name


class TrendDataSerializer(serializers.ModelSerializer):
    """
    Serializer for trend data.
    """
    user_name = serializers.SerializerMethodField()
    survey_title = serializers.SerializerMethodField()
    
    class Meta:
        model = TrendData
        fields = ('id', 'user', 'user_name', 'survey', 'survey_title', 'competency_name',
                 'score', 'response_count', 'relationship_type', 'survey_date', 'recorded_at')
        read_only_fields = ('id', 'recorded_at')
    
    def get_user_name(self, obj):
        return obj.user.full_name
    
    def get_survey_title(self, obj):
        return obj.survey.title


class DashboardWidgetSerializer(serializers.ModelSerializer):
    """
    Serializer for dashboard widgets.
    """
    class Meta:
        model = DashboardWidget
        fields = ('id', 'name', 'widget_type', 'chart_type', 'data_source', 'data_config',
                 'title', 'description', 'position_x', 'position_y', 'width', 'height',
                 'is_public', 'allowed_roles', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')


class AnalyticsCacheSerializer(serializers.ModelSerializer):
    """
    Serializer for analytics cache.
    """
    class Meta:
        model = AnalyticsCache
        fields = ('cache_key', 'cache_data', 'expires_at', 'created_at')
        read_only_fields = ('cache_key', 'created_at')


class SurveyAnalyticsSerializer(serializers.Serializer):
    """
    Serializer for survey analytics data.
    """
    survey_id = serializers.IntegerField()
    survey_title = serializers.CharField()
    total_participants = serializers.IntegerField()
    completion_rate = serializers.FloatField()
    average_response_time = serializers.FloatField()
    responses_by_relationship = serializers.DictField()
    competency_scores = serializers.DictField()
    trend_data = serializers.ListField()


class IndividualAnalyticsSerializer(serializers.Serializer):
    """
    Serializer for individual analytics data.
    """
    user_id = serializers.IntegerField()
    user_name = serializers.CharField()
    total_surveys = serializers.IntegerField()
    average_scores = serializers.DictField()
    competency_trends = serializers.DictField()
    strengths = serializers.ListField()
    development_areas = serializers.ListField()
    peer_comparison = serializers.DictField()


class OrganizationalAnalyticsSerializer(serializers.Serializer):
    """
    Serializer for organizational analytics data.
    """
    total_employees = serializers.IntegerField()
    total_surveys = serializers.IntegerField()
    overall_completion_rate = serializers.FloatField()
    department_performance = serializers.DictField()
    competency_gaps = serializers.DictField()
    engagement_metrics = serializers.DictField()
    trend_analysis = serializers.DictField()


class ReportGenerationSerializer(serializers.Serializer):
    """
    Serializer for report generation requests.
    """
    report_type = serializers.ChoiceField(choices=Report.ReportType.choices)
    survey_id = serializers.IntegerField()
    reviewee_id = serializers.IntegerField(required=False, allow_null=True)
    department = serializers.CharField(required=False, allow_blank=True)
    include_trends = serializers.BooleanField(default=True)
    include_recommendations = serializers.BooleanField(default=True)
    format = serializers.ChoiceField(choices=[('pdf', 'PDF'), ('excel', 'Excel'), ('both', 'Both')], default='pdf')


class ExportDataSerializer(serializers.Serializer):
    """
    Serializer for data export requests.
    """
    export_type = serializers.ChoiceField(choices=[
        ('survey_responses', 'Survey Responses'),
        ('user_data', 'User Data'),
        ('analytics_data', 'Analytics Data'),
        ('reports', 'Reports')
    ])
    survey_ids = serializers.ListField(child=serializers.IntegerField(), required=False)
    user_ids = serializers.ListField(child=serializers.IntegerField(), required=False)
    date_from = serializers.DateTimeField(required=False)
    date_to = serializers.DateTimeField(required=False)
    format = serializers.ChoiceField(choices=[('csv', 'CSV'), ('excel', 'Excel'), ('json', 'JSON')], default='csv')
