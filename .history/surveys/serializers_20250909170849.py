"""
Serializers for surveys app.
"""
from rest_framework import serializers
from django.utils import timezone
from .models import Survey, Question, SurveyAssignment, Response, SurveyTemplate, QuestionLibrary


class QuestionSerializer(serializers.ModelSerializer):
    """
    Serializer for questions.
    """
    class Meta:
        model = Question
        fields = ('id', 'question_text', 'question_type', 'is_required', 'order_index',
                 'options', 'min_value', 'max_value', 'min_length', 'max_length',
                 'help_text', 'is_competency_based', 'competency_category', 'created_at')
        read_only_fields = ('id', 'created_at')


class QuestionLibrarySerializer(serializers.ModelSerializer):
    """
    Serializer for question library.
    """
    class Meta:
        model = QuestionLibrary
        fields = ('id', 'question_text', 'question_type', 'category', 'options',
                 'help_text', 'is_competency_based', 'competency_category',
                 'usage_count', 'created_at')
        read_only_fields = ('id', 'usage_count', 'created_at')


class SurveySerializer(serializers.ModelSerializer):
    """
    Serializer for surveys.
    """
    questions = QuestionSerializer(many=True, read_only=True)
    creator_name = serializers.SerializerMethodField()
    completion_rate = serializers.SerializerMethodField()
    is_active = serializers.SerializerMethodField()
    
    class Meta:
        model = Survey
        fields = ('id', 'title', 'description', 'survey_type', 'status', 'creator',
                 'creator_name', 'is_anonymous', 'allow_self_review', 'allow_peer_review',
                 'allow_manager_review', 'allow_direct_report_review', 'start_date',
                 'end_date', 'min_reviewers_per_category', 'max_reviewers_per_category',
                 'reminder_settings', 'completion_rate', 'is_active', 'questions',
                 'created_at', 'updated_at')
        read_only_fields = ('id', 'creator', 'created_at', 'updated_at')
    
    def get_creator_name(self, obj):
        return obj.creator.full_name
    
    def get_completion_rate(self, obj):
        return obj.get_completion_rate()
    
    def get_is_active(self, obj):
        return obj.is_active()
    
    def validate(self, data):
        if data['start_date'] >= data['end_date']:
            raise serializers.ValidationError("End date must be after start date.")
        return data


class SurveyCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating surveys.
    """
    questions = QuestionSerializer(many=True, required=False)
    
    class Meta:
        model = Survey
        fields = ('title', 'description', 'survey_type', 'is_anonymous',
                 'allow_self_review', 'allow_peer_review', 'allow_manager_review',
                 'allow_direct_report_review', 'start_date', 'end_date',
                 'min_reviewers_per_category', 'max_reviewers_per_category',
                 'reminder_settings', 'questions')
    
    def validate(self, data):
        # Validate unique survey titles for custom surveys
        if data.get('survey_type') == 'custom':
            title = data.get('title')
            if Survey.objects.filter(title=title, survey_type='custom').exists():
                raise serializers.ValidationError({
                    'title': 'A custom survey with this title already exists. Please choose a unique name.'
                })
        
        # Validate dates
        if data.get('start_date') and data.get('end_date'):
            if data['start_date'] >= data['end_date']:
                raise serializers.ValidationError({
                    'end_date': 'End date must be after start date.'
                })
        
        return data
    
    def create(self, validated_data):
        questions_data = validated_data.pop('questions', [])
        survey = Survey.objects.create(**validated_data)
        
        for i, question_data in enumerate(questions_data):
            Question.objects.create(
                survey=survey,
                order_index=i + 1,
                **question_data
            )
        
        return survey


class SurveyAssignmentSerializer(serializers.ModelSerializer):
    """
    Serializer for survey assignments.
    """
    reviewee_name = serializers.SerializerMethodField()
    reviewer_name = serializers.SerializerMethodField()
    survey_title = serializers.SerializerMethodField()
    progress_percentage = serializers.SerializerMethodField()
    is_expired = serializers.SerializerMethodField()
    
    class Meta:
        model = SurveyAssignment
        fields = ('id', 'survey', 'survey_title', 'reviewee', 'reviewee_name',
                 'reviewer', 'reviewer_name', 'relationship_type', 'status',
                 'assigned_at', 'started_at', 'completed_at', 'declined_at',
                 'decline_reason', 'progress_percentage', 'is_expired')
        read_only_fields = ('id', 'assigned_at', 'started_at', 'completed_at',
                           'declined_at', 'progress_percentage', 'is_expired')
    
    def get_reviewee_name(self, obj):
        return obj.reviewee.full_name
    
    def get_reviewer_name(self, obj):
        return obj.reviewer.full_name
    
    def get_survey_title(self, obj):
        return obj.survey.title
    
    def get_progress_percentage(self, obj):
        return obj.get_progress_percentage()
    
    def get_is_expired(self, obj):
        return obj.is_expired()


class ResponseSerializer(serializers.ModelSerializer):
    """
    Serializer for survey responses.
    """
    question_text = serializers.SerializerMethodField()
    question_type = serializers.SerializerMethodField()
    
    class Meta:
        model = Response
        fields = ('id', 'survey_assignment', 'question', 'question_text', 'question_type',
                 'answer_value', 'answer_text', 'submitted_at', 'updated_at')
        read_only_fields = ('id', 'submitted_at', 'updated_at')
    
    def get_question_text(self, obj):
        return obj.question.question_text
    
    def get_question_type(self, obj):
        return obj.question.question_type


class ResponseCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating responses.
    """
    class Meta:
        model = Response
        fields = ('question', 'answer_value', 'answer_text')
    
    def create(self, validated_data):
        survey_assignment = self.context['survey_assignment']
        question = validated_data['question']
        
        # Check if response already exists
        response, created = Response.objects.get_or_create(
            survey_assignment=survey_assignment,
            question=question,
            defaults=validated_data
        )
        
        if not created:
            # Update existing response
            response.answer_value = validated_data.get('answer_value')
            response.answer_text = validated_data.get('answer_text', '')
            response.save()
        
        return response


class SurveyTemplateSerializer(serializers.ModelSerializer):
    """
    Serializer for survey templates.
    """
    created_by_name = serializers.SerializerMethodField()
    
    class Meta:
        model = SurveyTemplate
        fields = ('id', 'name', 'description', 'category', 'questions_data',
                 'survey_settings', 'is_public', 'created_by', 'created_by_name',
                 'usage_count', 'created_at')
        read_only_fields = ('id', 'created_by', 'usage_count', 'created_at')
    
    def get_created_by_name(self, obj):
        return obj.created_by.full_name if obj.created_by else None


class SurveyTemplateCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating survey templates.
    """
    class Meta:
        model = SurveyTemplate
        fields = ('name', 'description', 'category', 'questions_data',
                 'survey_settings', 'is_public')
    
    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)


class BulkAssignmentSerializer(serializers.Serializer):
    """
    Serializer for bulk survey assignments.
    """
    reviewee_ids = serializers.ListField(
        child=serializers.IntegerField(),
        allow_empty=False
    )
    reviewer_ids = serializers.ListField(
        child=serializers.IntegerField(),
        allow_empty=False
    )
    relationship_type = serializers.ChoiceField(
        choices=SurveyAssignment.RelationshipType.choices
    )
    
    def validate_reviewee_ids(self, value):
        from users.models import User
        existing_users = User.objects.filter(id__in=value, is_active=True)
        if len(existing_users) != len(value):
            raise serializers.ValidationError("Some reviewee IDs are invalid.")
        return value
    
    def validate_reviewer_ids(self, value):
        from users.models import User
        existing_users = User.objects.filter(id__in=value, is_active=True)
        if len(existing_users) != len(value):
            raise serializers.ValidationError("Some reviewer IDs are invalid.")
        return value


class SurveyStatsSerializer(serializers.Serializer):
    """
    Serializer for survey statistics.
    """
    total_assignments = serializers.IntegerField()
    completed_assignments = serializers.IntegerField()
    pending_assignments = serializers.IntegerField()
    declined_assignments = serializers.IntegerField()
    completion_rate = serializers.FloatField()
    average_response_time = serializers.FloatField()
    responses_by_relationship = serializers.DictField()
    responses_by_question = serializers.DictField()


class QuestionStatsSerializer(serializers.Serializer):
    """
    Serializer for question statistics.
    """
    question_id = serializers.IntegerField()
    question_text = serializers.CharField()
    question_type = serializers.CharField()
    total_responses = serializers.IntegerField()
    response_rate = serializers.FloatField()
    average_rating = serializers.FloatField(allow_null=True)
    response_distribution = serializers.DictField()
    text_responses = serializers.ListField(child=serializers.CharField())
