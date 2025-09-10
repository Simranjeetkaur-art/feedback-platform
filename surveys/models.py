"""
Survey models for the 360° feedback platform.
"""
from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
import json

User = get_user_model()


class Survey(models.Model):
    """
    Main survey model.
    """
    class SurveyType(models.TextChoices):
        PERFORMANCE_360 = 'performance_360', '360° Performance Review'
        LEADERSHIP_360 = 'leadership_360', '360° Leadership Assessment'
        SKILLS_ASSESSMENT = 'skills_assessment', 'Skills Assessment'
        CUSTOM = 'custom', 'Custom Survey'
    
    class SurveyStatus(models.TextChoices):
        DRAFT = 'draft', 'Draft'
        ACTIVE = 'active', 'Active'
        PAUSED = 'paused', 'Paused'
        COMPLETED = 'completed', 'Completed'
        ARCHIVED = 'archived', 'Archived'
    
    # Basic information
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    survey_type = models.CharField(max_length=50, choices=SurveyType.choices, default=SurveyType.CUSTOM)
    
    # Creator and organization
    creator = models.ForeignKey(User, on_delete=models.CASCADE, related_name='created_surveys')
    
    # Survey settings
    status = models.CharField(max_length=20, choices=SurveyStatus.choices, default=SurveyStatus.DRAFT)
    is_anonymous = models.BooleanField(default=True)
    allow_self_review = models.BooleanField(default=True)
    allow_peer_review = models.BooleanField(default=True)
    allow_manager_review = models.BooleanField(default=True)
    allow_direct_report_review = models.BooleanField(default=True)
    
    # Timing
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()
    
    # Configuration
    min_reviewers_per_category = models.JSONField(default=dict, blank=True)
    max_reviewers_per_category = models.JSONField(default=dict, blank=True)
    reminder_settings = models.JSONField(default=dict, blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'surveys'
        verbose_name = 'Survey'
        verbose_name_plural = 'Surveys'
        ordering = ['-created_at']
    
    def __str__(self):
        return self.title
    
    def is_active(self):
        """Check if survey is currently active."""
        now = timezone.now()
        return (self.status == self.SurveyStatus.ACTIVE and 
                self.start_date <= now <= self.end_date)
    
    def get_completion_rate(self):
        """Calculate overall completion rate."""
        total_assignments = self.survey_assignments.count()
        if total_assignments == 0:
            return 0
        completed_assignments = self.survey_assignments.filter(status='completed').count()
        return (completed_assignments / total_assignments) * 100


class Question(models.Model):
    """
    Survey questions model.
    """
    class QuestionType(models.TextChoices):
        MULTIPLE_CHOICE_SINGLE = 'multiple_choice_single', 'Multiple Choice (Single)'
        MULTIPLE_CHOICE_MULTIPLE = 'multiple_choice_multiple', 'Multiple Choice (Multiple)'
        LIKERT_SCALE = 'likert_scale', 'Likert Scale'
        RATING_SCALE = 'rating_scale', 'Rating Scale'
        OPEN_TEXT_SHORT = 'open_text_short', 'Open Text (Short)'
        OPEN_TEXT_LONG = 'open_text_long', 'Open Text (Long)'
        RANKING = 'ranking', 'Ranking'
        YES_NO = 'yes_no', 'Yes/No'
        NUMERICAL = 'numerical', 'Numerical'
    
    # Basic information
    survey = models.ForeignKey(Survey, on_delete=models.CASCADE, related_name='questions')
    question_text = models.TextField()
    question_type = models.CharField(max_length=50, choices=QuestionType.choices)
    
    # Question configuration
    is_required = models.BooleanField(default=True)
    order_index = models.PositiveIntegerField()
    
    # Options for multiple choice, likert scale, etc.
    options = models.JSONField(default=list, blank=True)
    
    # Validation rules
    min_value = models.IntegerField(null=True, blank=True)
    max_value = models.IntegerField(null=True, blank=True)
    min_length = models.PositiveIntegerField(null=True, blank=True)
    max_length = models.PositiveIntegerField(null=True, blank=True)
    
    # Additional settings
    help_text = models.TextField(blank=True)
    is_competency_based = models.BooleanField(default=False)
    competency_category = models.CharField(max_length=100, blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'questions'
        verbose_name = 'Question'
        verbose_name_plural = 'Questions'
        ordering = ['order_index']
        unique_together = ['survey', 'order_index']
    
    def __str__(self):
        return f"{self.survey.title} - {self.question_text[:50]}..."


class SurveyAssignment(models.Model):
    """
    Survey assignments linking reviewees with reviewers.
    """
    class RelationshipType(models.TextChoices):
        SELF = 'self', 'Self'
        MANAGER = 'manager', 'Manager'
        DIRECT_REPORT = 'direct_report', 'Direct Report'
        PEER = 'peer', 'Peer'
        EXTERNAL = 'external', 'External'
    
    class AssignmentStatus(models.TextChoices):
        PENDING = 'pending', 'Pending'
        IN_PROGRESS = 'in_progress', 'In Progress'
        COMPLETED = 'completed', 'Completed'
        DECLINED = 'declined', 'Declined'
        EXPIRED = 'expired', 'Expired'
    
    # Assignment details
    survey = models.ForeignKey(Survey, on_delete=models.CASCADE, related_name='survey_assignments')
    reviewee = models.ForeignKey(User, on_delete=models.CASCADE, related_name='received_assignments')
    reviewer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='given_assignments')
    relationship_type = models.CharField(max_length=20, choices=RelationshipType.choices)
    
    # Status and timing
    status = models.CharField(max_length=20, choices=AssignmentStatus.choices, default=AssignmentStatus.PENDING)
    assigned_at = models.DateTimeField(auto_now_add=True)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    declined_at = models.DateTimeField(null=True, blank=True)
    decline_reason = models.TextField(blank=True)
    
    # Reminder tracking
    last_reminder_sent = models.DateTimeField(null=True, blank=True)
    reminder_count = models.PositiveIntegerField(default=0)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'survey_assignments'
        verbose_name = 'Survey Assignment'
        verbose_name_plural = 'Survey Assignments'
        unique_together = ['survey', 'reviewee', 'reviewer']
        ordering = ['-assigned_at']
    
    def __str__(self):
        return f"{self.reviewer.full_name} -> {self.reviewee.full_name} ({self.survey.title})"
    
    def is_expired(self):
        """Check if assignment has expired."""
        return timezone.now() > self.survey.end_date
    
    def get_progress_percentage(self):
        """Calculate completion progress."""
        total_questions = self.survey.questions.filter(is_required=True).count()
        if total_questions == 0:
            return 100
        answered_questions = self.responses.filter(question__is_required=True).count()
        return (answered_questions / total_questions) * 100


class Response(models.Model):
    """
    Survey responses model.
    """
    # Response details
    survey_assignment = models.ForeignKey(SurveyAssignment, on_delete=models.CASCADE, related_name='responses')
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='responses')
    
    # Answer data
    answer_value = models.JSONField(null=True, blank=True)  # For structured answers
    answer_text = models.TextField(blank=True)  # For text answers
    
    # Metadata
    submitted_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'responses'
        verbose_name = 'Response'
        verbose_name_plural = 'Responses'
        unique_together = ['survey_assignment', 'question']
        ordering = ['submitted_at']
    
    def __str__(self):
        return f"{self.survey_assignment} - {self.question.question_text[:30]}..."


class SurveyTemplate(models.Model):
    """
    Pre-built survey templates.
    """
    class TemplateCategory(models.TextChoices):
        PERFORMANCE = 'performance', 'Performance Review'
        LEADERSHIP = 'leadership', 'Leadership Assessment'
        SKILLS = 'skills', 'Skills Assessment'
        ENGAGEMENT = 'engagement', 'Employee Engagement'
        ONBOARDING = 'onboarding', 'Onboarding'
        EXIT = 'exit', 'Exit Interview'
    
    # Template information
    name = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(max_length=50, choices=TemplateCategory.choices)
    
    # Template data
    questions_data = models.JSONField()  # Serialized questions
    survey_settings = models.JSONField(default=dict)
    
    # Metadata
    is_public = models.BooleanField(default=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    usage_count = models.PositiveIntegerField(default=0)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'survey_templates'
        verbose_name = 'Survey Template'
        verbose_name_plural = 'Survey Templates'
        ordering = ['-usage_count', '-created_at']
    
    def __str__(self):
        return self.name
    
    def create_survey_from_template(self, creator, title, **kwargs):
        """Create a new survey from this template."""
        survey = Survey.objects.create(
            title=title,
            creator=creator,
            survey_type=kwargs.get('survey_type', 'custom'),
            start_date=kwargs.get('start_date'),
            end_date=kwargs.get('end_date'),
            **kwargs
        )
        
        # Create questions from template data
        for i, question_data in enumerate(self.questions_data):
            Question.objects.create(
                survey=survey,
                question_text=question_data['question_text'],
                question_type=question_data['question_type'],
                is_required=question_data.get('is_required', True),
                order_index=i + 1,
                options=question_data.get('options', []),
                help_text=question_data.get('help_text', ''),
                is_competency_based=question_data.get('is_competency_based', False),
                competency_category=question_data.get('competency_category', ''),
            )
        
        # Update usage count
        self.usage_count += 1
        self.save(update_fields=['usage_count'])
        
        return survey


class QuestionLibrary(models.Model):
    """
    Reusable question library.
    """
    class QuestionCategory(models.TextChoices):
        COMMUNICATION = 'communication', 'Communication'
        LEADERSHIP = 'leadership', 'Leadership'
        TEAMWORK = 'teamwork', 'Teamwork'
        PROBLEM_SOLVING = 'problem_solving', 'Problem Solving'
        ADAPTABILITY = 'adaptability', 'Adaptability'
        INITIATIVE = 'initiative', 'Initiative'
        TECHNICAL_SKILLS = 'technical_skills', 'Technical Skills'
        CUSTOMER_SERVICE = 'customer_service', 'Customer Service'
        GENERAL = 'general', 'General'
    
    # Question information
    question_text = models.TextField()
    question_type = models.CharField(max_length=50, choices=Question.QuestionType.choices)
    category = models.CharField(max_length=50, choices=QuestionCategory.choices, default=QuestionCategory.GENERAL)
    
    # Question configuration
    options = models.JSONField(default=list, blank=True)
    help_text = models.TextField(blank=True)
    is_competency_based = models.BooleanField(default=False)
    competency_category = models.CharField(max_length=100, blank=True)
    
    # Usage tracking
    usage_count = models.PositiveIntegerField(default=0)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'question_library'
        verbose_name = 'Question Library Item'
        verbose_name_plural = 'Question Library'
        ordering = ['-usage_count', '-created_at']
    
    def __str__(self):
        return f"{self.category} - {self.question_text[:50]}..."
