"""
Notifications models for the 360° feedback platform.
"""
from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone

User = get_user_model()


class Notification(models.Model):
    """
    User notifications model.
    """
    class NotificationType(models.TextChoices):
        SURVEY_ASSIGNED = 'survey_assigned', 'Survey Assigned'
        SURVEY_REMINDER = 'survey_reminder', 'Survey Reminder'
        SURVEY_COMPLETED = 'survey_completed', 'Survey Completed'
        REPORT_GENERATED = 'report_generated', 'Report Generated'
        SYSTEM_ANNOUNCEMENT = 'system_announcement', 'System Announcement'
        USER_INVITATION = 'user_invitation', 'User Invitation'
        PASSWORD_RESET = 'password_reset', 'Password Reset'
    
    class Priority(models.TextChoices):
        LOW = 'low', 'Low'
        MEDIUM = 'medium', 'Medium'
        HIGH = 'high', 'High'
        URGENT = 'urgent', 'Urgent'
    
    # Notification details
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    notification_type = models.CharField(max_length=50, choices=NotificationType.choices)
    title = models.CharField(max_length=200)
    message = models.TextField()
    priority = models.CharField(max_length=10, choices=Priority.choices, default=Priority.MEDIUM)
    
    # Status and interaction
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)
    is_archived = models.BooleanField(default=False)
    
    # Related objects (optional)
    survey = models.ForeignKey('surveys.Survey', on_delete=models.CASCADE, null=True, blank=True)
    report = models.ForeignKey('analytics.Report', on_delete=models.CASCADE, null=True, blank=True)
    
    # Action data
    action_url = models.URLField(blank=True)
    action_text = models.CharField(max_length=100, blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'notifications'
        verbose_name = 'Notification'
        verbose_name_plural = 'Notifications'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.full_name} - {self.title}"
    
    def mark_as_read(self):
        """Mark notification as read."""
        if not self.is_read:
            self.is_read = True
            self.read_at = timezone.now()
            self.save(update_fields=['is_read', 'read_at'])


class EmailTemplate(models.Model):
    """
    Email templates for notifications.
    """
    class TemplateType(models.TextChoices):
        SURVEY_ASSIGNED = 'survey_assigned', 'Survey Assigned'
        SURVEY_REMINDER = 'survey_reminder', 'Survey Reminder'
        SURVEY_COMPLETED = 'survey_completed', 'Survey Completed'
        REPORT_GENERATED = 'report_generated', 'Report Generated'
        USER_INVITATION = 'user_invitation', 'User Invitation'
        PASSWORD_RESET = 'password_reset', 'Password Reset'
        WELCOME = 'welcome', 'Welcome Email'
    
    # Template details
    name = models.CharField(max_length=100)
    template_type = models.CharField(max_length=50, choices=TemplateType.choices, unique=True)
    subject = models.CharField(max_length=200)
    
    # Email content
    html_content = models.TextField()
    text_content = models.TextField()
    
    # Template variables
    variables = models.JSONField(default=list, help_text="List of available template variables")
    
    # Status
    is_active = models.BooleanField(default=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'email_templates'
        verbose_name = 'Email Template'
        verbose_name_plural = 'Email Templates'
        ordering = ['template_type']
    
    def __str__(self):
        return f"{self.name} ({self.template_type})"


class NotificationPreference(models.Model):
    """
    User notification preferences.
    """
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='notification_preferences')
    
    # Email preferences
    email_survey_assignments = models.BooleanField(default=True)
    email_survey_reminders = models.BooleanField(default=True)
    email_report_generated = models.BooleanField(default=True)
    email_system_announcements = models.BooleanField(default=True)
    
    # In-app preferences
    in_app_survey_assignments = models.BooleanField(default=True)
    in_app_survey_reminders = models.BooleanField(default=True)
    in_app_report_generated = models.BooleanField(default=True)
    in_app_system_announcements = models.BooleanField(default=True)
    
    # Frequency settings
    reminder_frequency = models.CharField(
        max_length=20,
        choices=[
            ('immediate', 'Immediate'),
            ('daily', 'Daily'),
            ('weekly', 'Weekly'),
            ('never', 'Never')
        ],
        default='daily'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'notification_preferences'
        verbose_name = 'Notification Preference'
        verbose_name_plural = 'Notification Preferences'
    
    def __str__(self):
        return f"{self.user.full_name} - Notification Preferences"
