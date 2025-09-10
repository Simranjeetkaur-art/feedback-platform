"""
Views for surveys app.
"""
from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Q, Count, Avg
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings
from django.db import transaction

from .models import Survey, Question, SurveyAssignment, Response, SurveyTemplate, QuestionLibrary
from .serializers import (
    SurveySerializer, SurveyCreateSerializer, QuestionSerializer,
    SurveyAssignmentSerializer, ResponseSerializer, ResponseCreateSerializer,
    SurveyTemplateSerializer, SurveyTemplateCreateSerializer, BulkAssignmentSerializer,
    SurveyStatsSerializer, QuestionStatsSerializer, QuestionLibrarySerializer
)
from .permissions import CanManageSurvey, CanViewSurvey, CanRespondToSurvey
from .tasks import send_survey_reminder


class SurveyListView(generics.ListCreateAPIView):
    """
    List and create surveys.
    """
    serializer_class = SurveySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return SurveyCreateSerializer
        return SurveySerializer
    
    def perform_create(self, serializer):
        serializer.save(creator=self.request.user)
    
    def get_queryset(self):
        user = self.request.user
        
        # Admins and HR managers can see all surveys
        if user.role in ['admin', 'hr_manager']:
            return Survey.objects.all()
        
        # Regular users can see surveys they created or are assigned to
        return Survey.objects.filter(
            Q(creator=user) | 
            Q(survey_assignments__reviewer=user) |
            Q(survey_assignments__reviewee=user)
        ).distinct()
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return SurveyCreateSerializer
        return SurveySerializer
    
    def perform_create(self, serializer):
        serializer.save(creator=self.request.user)


class SurveyDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Retrieve, update, or delete a survey.
    """
    queryset = Survey.objects.all()
    serializer_class = SurveySerializer
    permission_classes = [permissions.IsAuthenticated, CanManageSurvey]


class MySurveyListView(generics.ListAPIView):
    """
    List surveys assigned to the current user.
    """
    serializer_class = SurveyAssignmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        return SurveyAssignment.objects.filter(
            Q(reviewer=user) | Q(reviewee=user)
        ).select_related('survey', 'reviewer', 'reviewee').order_by('-created_at')


class QuestionListView(generics.ListCreateAPIView):
    """
    List and create questions for a survey.
    """
    serializer_class = QuestionSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageSurvey]
    
    def get_queryset(self):
        survey_id = self.kwargs['survey_id']
        return Question.objects.filter(survey_id=survey_id)
    
    def perform_create(self, serializer):
        survey_id = self.kwargs['survey_id']
        survey = Survey.objects.get(id=survey_id)
        serializer.save(survey=survey)


class QuestionDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Retrieve, update, or delete a question.
    """
    serializer_class = QuestionSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageSurvey]
    
    def get_queryset(self):
        survey_id = self.kwargs['survey_id']
        return Question.objects.filter(survey_id=survey_id)


class SurveyAssignmentListView(generics.ListCreateAPIView):
    """
    List and create survey assignments.
    """
    serializer_class = SurveyAssignmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        survey_id = self.kwargs.get('survey_id')
        
        queryset = SurveyAssignment.objects.all()
        
        if survey_id:
            queryset = queryset.filter(survey_id=survey_id)
        
        # Filter based on user role and permissions
        if user.role not in ['admin', 'hr_manager']:
            queryset = queryset.filter(
                Q(reviewer=user) | Q(reviewee=user)
            )
        
        return queryset


class SurveyAssignmentDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Retrieve, update, or delete a survey assignment.
    """
    queryset = SurveyAssignment.objects.all()
    serializer_class = SurveyAssignmentSerializer
    permission_classes = [permissions.IsAuthenticated]


class BulkAssignmentView(APIView):
    """
    Create bulk survey assignments.
    """
    permission_classes = [permissions.IsAuthenticated, CanManageSurvey]
    
    def post(self, request, survey_id):
        serializer = BulkAssignmentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        survey = Survey.objects.get(id=survey_id)
        reviewee_ids = serializer.validated_data['reviewee_ids']
        reviewer_ids = serializer.validated_data['reviewer_ids']
        relationship_type = serializer.validated_data['relationship_type']
        
        assignments_created = 0
        
        with transaction.atomic():
            for reviewee_id in reviewee_ids:
                for reviewer_id in reviewer_ids:
                    assignment, created = SurveyAssignment.objects.get_or_create(
                        survey=survey,
                        reviewee_id=reviewee_id,
                        reviewer_id=reviewer_id,
                        defaults={'relationship_type': relationship_type}
                    )
                    if created:
                        assignments_created += 1
        
        return Response({
            'message': f'Created {assignments_created} new assignments.',
            'assignments_created': assignments_created
        })


class ResponseListView(generics.ListCreateAPIView):
    """
    List and create responses for a survey assignment.
    """
    serializer_class = ResponseSerializer
    permission_classes = [permissions.IsAuthenticated, CanRespondToSurvey]
    
    def get_queryset(self):
        assignment_id = self.kwargs['assignment_id']
        return Response.objects.filter(survey_assignment_id=assignment_id)
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return ResponseCreateSerializer
        return ResponseSerializer
    
    def perform_create(self, serializer):
        assignment_id = self.kwargs['assignment_id']
        assignment = SurveyAssignment.objects.get(id=assignment_id)
        
        # Update assignment status
        if assignment.status == 'pending':
            assignment.status = 'in_progress'
            assignment.started_at = timezone.now()
            assignment.save()
        
        serializer.save(survey_assignment=assignment)


class ResponseDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Retrieve, update, or delete a response.
    """
    serializer_class = ResponseSerializer
    permission_classes = [permissions.IsAuthenticated, CanRespondToSurvey]
    
    def get_queryset(self):
        assignment_id = self.kwargs['assignment_id']
        return Response.objects.filter(survey_assignment_id=assignment_id)


class SurveyTemplateListView(generics.ListCreateAPIView):
    """
    List and create survey templates.
    """
    queryset = SurveyTemplate.objects.filter(is_public=True)
    serializer_class = SurveyTemplateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return SurveyTemplateCreateSerializer
        return SurveyTemplateSerializer


class SurveyTemplateDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Retrieve, update, or delete a survey template.
    """
    queryset = SurveyTemplate.objects.all()
    serializer_class = SurveyTemplateSerializer
    permission_classes = [permissions.IsAuthenticated]


class CreateSurveyFromTemplateView(APIView):
    """
    Create a new survey from a template.
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, template_id):
        template = SurveyTemplate.objects.get(id=template_id)
        
        # Extract survey data from request
        survey_data = {
            'title': request.data.get('title'),
            'creator': request.user,
            'start_date': request.data.get('start_date'),
            'end_date': request.data.get('end_date'),
            'survey_type': request.data.get('survey_type', 'custom'),
        }
        
        # Create survey from template
        survey = template.create_survey_from_template(**survey_data)
        
        return Response({
            'message': 'Survey created successfully from template.',
            'survey': SurveySerializer(survey).data
        })


class QuestionLibraryListView(generics.ListCreateAPIView):
    """
    List and create question library items.
    """
    queryset = QuestionLibrary.objects.all()
    serializer_class = QuestionLibrarySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class QuestionLibraryDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Retrieve, update, or delete a question library item.
    """
    queryset = QuestionLibrary.objects.all()
    serializer_class = QuestionLibrarySerializer
    permission_classes = [permissions.IsAuthenticated]


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated, CanViewSurvey])
def survey_stats(request, survey_id):
    """
    Get survey statistics.
    """
    survey = Survey.objects.get(id=survey_id)
    
    # Basic stats
    total_assignments = survey.survey_assignments.count()
    completed_assignments = survey.survey_assignments.filter(status='completed').count()
    pending_assignments = survey.survey_assignments.filter(status='pending').count()
    declined_assignments = survey.survey_assignments.filter(status='declined').count()
    
    completion_rate = (completed_assignments / total_assignments * 100) if total_assignments > 0 else 0
    
    # Average response time
    completed_assignments_with_times = survey.survey_assignments.filter(
        status='completed',
        started_at__isnull=False
    )
    
    if completed_assignments_with_times.exists():
        total_time = sum([
            (assignment.completed_at - assignment.started_at).total_seconds()
            for assignment in completed_assignments_with_times
        ])
        average_response_time = total_time / completed_assignments_with_times.count()
    else:
        average_response_time = 0
    
    # Responses by relationship type
    responses_by_relationship = {}
    for relationship_type, _ in SurveyAssignment.RelationshipType.choices:
        count = survey.survey_assignments.filter(
            relationship_type=relationship_type,
            status='completed'
        ).count()
        responses_by_relationship[relationship_type] = count
    
    # Responses by question
    responses_by_question = {}
    for question in survey.questions.all():
        response_count = Response.objects.filter(
            survey_assignment__survey=survey,
            question=question
        ).count()
        responses_by_question[question.id] = {
            'question_text': question.question_text,
            'response_count': response_count
        }
    
    stats_data = {
        'total_assignments': total_assignments,
        'completed_assignments': completed_assignments,
        'pending_assignments': pending_assignments,
        'declined_assignments': declined_assignments,
        'completion_rate': completion_rate,
        'average_response_time': average_response_time,
        'responses_by_relationship': responses_by_relationship,
        'responses_by_question': responses_by_question
    }
    
    serializer = SurveyStatsSerializer(stats_data)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated, CanViewSurvey])
def question_stats(request, survey_id, question_id):
    """
    Get question statistics.
    """
    question = Question.objects.get(id=question_id, survey_id=survey_id)
    
    # Get all responses for this question
    responses = Response.objects.filter(
        survey_assignment__survey_id=survey_id,
        question=question
    )
    
    total_responses = responses.count()
    total_assignments = SurveyAssignment.objects.filter(survey_id=survey_id).count()
    response_rate = (total_responses / total_assignments * 100) if total_assignments > 0 else 0
    
    # Calculate statistics based on question type
    if question.question_type in ['likert_scale', 'rating_scale']:
        # Calculate average rating
        ratings = [r.answer_value for r in responses if r.answer_value is not None]
        average_rating = sum(ratings) / len(ratings) if ratings else None
        
        # Response distribution
        response_distribution = {}
        for rating in ratings:
            response_distribution[rating] = response_distribution.get(rating, 0) + 1
    else:
        average_rating = None
        response_distribution = {}
    
    # Text responses for open-ended questions
    text_responses = [r.answer_text for r in responses if r.answer_text]
    
    stats_data = {
        'question_id': question.id,
        'question_text': question.question_text,
        'question_type': question.question_type,
        'total_responses': total_responses,
        'response_rate': response_rate,
        'average_rating': average_rating,
        'response_distribution': response_distribution,
        'text_responses': text_responses
    }
    
    serializer = QuestionStatsSerializer(stats_data)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def send_reminder(request, assignment_id):
    """
    Send reminder for a survey assignment.
    """
    assignment = SurveyAssignment.objects.get(id=assignment_id)
    
    # Check if user can send reminders
    if not (request.user.role in ['admin', 'hr_manager'] or 
            request.user == assignment.survey.creator):
        return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
    
    # Send reminder email
    send_survey_reminder.delay(assignment.id)
    
    # Update reminder tracking
    assignment.last_reminder_sent = timezone.now()
    assignment.reminder_count += 1
    assignment.save()
    
    return Response({'message': 'Reminder sent successfully.'})


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def complete_assignment(request, assignment_id):
    """
    Mark a survey assignment as completed.
    """
    assignment = SurveyAssignment.objects.get(id=assignment_id)
    
    # Check if user is the reviewer
    if request.user != assignment.reviewer:
        return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
    
    # Check if all required questions are answered
    required_questions = assignment.survey.questions.filter(is_required=True)
    answered_questions = Response.objects.filter(
        survey_assignment=assignment,
        question__in=required_questions
    ).values_list('question_id', flat=True)
    
    if len(answered_questions) < required_questions.count():
        return Response({
            'error': 'Please answer all required questions before completing the survey.'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # Mark as completed
    assignment.status = 'completed'
    assignment.completed_at = timezone.now()
    assignment.save()
    
    return Response({'message': 'Survey completed successfully.'})
