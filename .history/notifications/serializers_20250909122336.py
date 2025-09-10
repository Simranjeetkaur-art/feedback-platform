"""
Serializers for notifications app.
"""
from rest_framework import serializers
from .models import Notification, EmailTemplate, NotificationPreference


class NotificationSerializer(serializers.ModelSerializer):
    """
    Serializer for notifications.
    """
    class Meta:
        model = Notification
        fields = ('id', 'notification_type', 'title', 'message', 'priority',
                 'is_read', 'read_at', 'is_archived', 'survey', 'report',
                 'action_url', 'action_text', 'created_at')
        read_only_fields = ('id', 'read_at', 'created_at')


class EmailTemplateSerializer(serializers.ModelSerializer):
    """
    Serializer for email templates.
    """
    class Meta:
        model = EmailTemplate
        fields = ('id', 'name', 'template_type', 'subject', 'html_content',
                 'text_content', 'variables', 'is_active', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')


class NotificationPreferenceSerializer(serializers.ModelSerializer):
    """
    Serializer for notification preferences.
    """
    class Meta:
        model = NotificationPreference
        fields = ('email_survey_assignments', 'email_survey_reminders',
                 'email_report_generated', 'email_system_announcements',
                 'in_app_survey_assignments', 'in_app_survey_reminders',
                 'in_app_report_generated', 'in_app_system_announcements',
                 'reminder_frequency')
