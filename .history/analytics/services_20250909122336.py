"""
Analytics services for data processing and calculations.
"""
from django.db.models import Avg, Count, Q, F
from django.utils import timezone
from datetime import timedelta
from .models import Report, CompetencyAnalysis, TrendData, AnalyticsCache
from surveys.models import Survey, SurveyAssignment, Response, Question
from users.models import User
import json


class AnalyticsService:
    """
    Service class for analytics calculations and data processing.
    """
    
    def __init__(self):
        self.cache_duration = timedelta(hours=1)
    
    def get_survey_analytics(self, survey_id):
        """
        Get comprehensive analytics for a survey.
        """
        cache_key = f"survey_analytics_{survey_id}"
        cached_data = self._get_cached_data(cache_key)
        if cached_data:
            return cached_data
        
        survey = Survey.objects.get(id=survey_id)
        
        # Basic metrics
        total_assignments = survey.survey_assignments.count()
        completed_assignments = survey.survey_assignments.filter(status='completed').count()
        completion_rate = (completed_assignments / total_assignments * 100) if total_assignments > 0 else 0
        
        # Response time analysis
        completed_with_times = survey.survey_assignments.filter(
            status='completed',
            started_at__isnull=False
        )
        
        if completed_with_times.exists():
            total_time = sum([
                (assignment.completed_at - assignment.started_at).total_seconds()
                for assignment in completed_with_times
            ])
            average_response_time = total_time / completed_with_times.count()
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
        
        # Competency scores
        competency_scores = self._calculate_competency_scores(survey_id)
        
        # Trend data
        trend_data = self._get_survey_trend_data(survey_id)
        
        data = {
            'survey_id': survey_id,
            'survey_title': survey.title,
            'total_participants': total_assignments,
            'completion_rate': completion_rate,
            'average_response_time': average_response_time,
            'responses_by_relationship': responses_by_relationship,
            'competency_scores': competency_scores,
            'trend_data': trend_data
        }
        
        self._cache_data(cache_key, data)
        return data
    
    def get_individual_analytics(self, user_id):
        """
        Get analytics data for an individual user.
        """
        cache_key = f"individual_analytics_{user_id}"
        cached_data = self._get_cached_data(cache_key)
        if cached_data:
            return cached_data
        
        user = User.objects.get(id=user_id)
        
        # Get all surveys for this user
        user_surveys = Survey.objects.filter(
            survey_assignments__reviewee=user
        ).distinct()
        
        total_surveys = user_surveys.count()
        
        # Calculate average scores by competency
        average_scores = self._calculate_user_average_scores(user_id)
        
        # Competency trends over time
        competency_trends = self._get_user_competency_trends(user_id)
        
        # Identify strengths and development areas
        strengths, development_areas = self._identify_strengths_and_gaps(user_id)
        
        # Peer comparison
        peer_comparison = self._get_peer_comparison(user_id)
        
        data = {
            'user_id': user_id,
            'user_name': user.full_name,
            'total_surveys': total_surveys,
            'average_scores': average_scores,
            'competency_trends': competency_trends,
            'strengths': strengths,
            'development_areas': development_areas,
            'peer_comparison': peer_comparison
        }
        
        self._cache_data(cache_key, data)
        return data
    
    def get_organizational_analytics(self):
        """
        Get organizational-level analytics.
        """
        cache_key = "organizational_analytics"
        cached_data = self._get_cached_data(cache_key)
        if cached_data:
            return cached_data
        
        # Basic metrics
        total_employees = User.objects.filter(is_active=True).count()
        total_surveys = Survey.objects.count()
        
        # Overall completion rate
        all_assignments = SurveyAssignment.objects.all()
        completed_assignments = all_assignments.filter(status='completed').count()
        overall_completion_rate = (completed_assignments / all_assignments.count() * 100) if all_assignments.exists() else 0
        
        # Department performance
        department_performance = self._calculate_department_performance()
        
        # Organizational competency gaps
        competency_gaps = self._identify_organizational_gaps()
        
        # Engagement metrics
        engagement_metrics = self._calculate_engagement_metrics()
        
        # Trend analysis
        trend_analysis = self._get_organizational_trends()
        
        data = {
            'total_employees': total_employees,
            'total_surveys': total_surveys,
            'overall_completion_rate': overall_completion_rate,
            'department_performance': department_performance,
            'competency_gaps': competency_gaps,
            'engagement_metrics': engagement_metrics,
            'trend_analysis': trend_analysis
        }
        
        self._cache_data(cache_key, data)
        return data
    
    def get_competency_radar_data(self, user_id, survey_id):
        """
        Get data for competency radar chart.
        """
        cache_key = f"radar_data_{user_id}_{survey_id}"
        cached_data = self._get_cached_data(cache_key)
        if cached_data:
            return cached_data
        
        # Get competency-based questions
        competency_questions = Question.objects.filter(
            survey_id=survey_id,
            is_competency_based=True
        ).values('competency_category', 'id').distinct()
        
        radar_data = []
        
        for competency in competency_questions:
            category = competency['competency_category']
            
            # Get responses for this competency
            responses = Response.objects.filter(
                survey_assignment__reviewee_id=user_id,
                survey_assignment__survey_id=survey_id,
                question__competency_category=category
            )
            
            if responses.exists():
                # Calculate average score for this competency
                scores = [r.answer_value for r in responses if r.answer_value is not None]
                if scores:
                    average_score = sum(scores) / len(scores)
                    radar_data.append({
                        'competency': category,
                        'score': average_score,
                        'responses': len(scores)
                    })
        
        self._cache_data(cache_key, radar_data)
        return radar_data
    
    def get_trend_analysis(self, user_id):
        """
        Get trend analysis for a user over time.
        """
        cache_key = f"trend_analysis_{user_id}"
        cached_data = self._get_cached_data(cache_key)
        if cached_data:
            return cached_data
        
        # Get trend data points
        trend_points = TrendData.objects.filter(user_id=user_id).order_by('survey_date')
        
        # Group by competency
        trends_by_competency = {}
        for point in trend_points:
            competency = point.competency_name
            if competency not in trends_by_competency:
                trends_by_competency[competency] = []
            
            trends_by_competency[competency].append({
                'date': point.survey_date.isoformat(),
                'score': point.score,
                'survey_title': point.survey.title,
                'relationship_type': point.relationship_type
            })
        
        self._cache_data(cache_key, trends_by_competency)
        return trends_by_competency
    
    def get_heatmap_data(self, survey_id):
        """
        Get heatmap data for organizational strengths/gaps.
        """
        cache_key = f"heatmap_data_{survey_id}"
        cached_data = self._get_cached_data(cache_key)
        if cached_data:
            return cached_data
        
        # Get all competency categories
        competencies = Question.objects.filter(
            survey_id=survey_id,
            is_competency_based=True
        ).values_list('competency_category', flat=True).distinct()
        
        # Get all departments
        departments = User.objects.filter(
            is_active=True,
            department__isnull=False
        ).values_list('department', flat=True).distinct()
        
        heatmap_data = []
        
        for department in departments:
            dept_data = {'department': department, 'competencies': {}}
            
            for competency in competencies:
                # Calculate average score for this department and competency
                responses = Response.objects.filter(
                    survey_assignment__survey_id=survey_id,
                    survey_assignment__reviewee__department=department,
                    question__competency_category=competency
                )
                
                if responses.exists():
                    scores = [r.answer_value for r in responses if r.answer_value is not None]
                    if scores:
                        average_score = sum(scores) / len(scores)
                        dept_data['competencies'][competency] = {
                            'score': average_score,
                            'responses': len(scores)
                        }
            
            heatmap_data.append(dept_data)
        
        self._cache_data(cache_key, heatmap_data)
        return heatmap_data
    
    def get_participation_metrics(self):
        """
        Get participation metrics and statistics.
        """
        cache_key = "participation_metrics"
        cached_data = self._get_cached_data(cache_key)
        if cached_data:
            return cached_data
        
        # Overall participation
        total_assignments = SurveyAssignment.objects.count()
        completed_assignments = SurveyAssignment.objects.filter(status='completed').count()
        participation_rate = (completed_assignments / total_assignments * 100) if total_assignments > 0 else 0
        
        # Participation by role
        participation_by_role = {}
        for role, _ in User.Role.choices:
            role_assignments = SurveyAssignment.objects.filter(reviewer__role=role)
            role_completed = role_assignments.filter(status='completed').count()
            role_rate = (role_completed / role_assignments.count() * 100) if role_assignments.exists() else 0
            participation_by_role[role] = {
                'total': role_assignments.count(),
                'completed': role_completed,
                'rate': role_rate
            }
        
        # Participation by department
        participation_by_department = {}
        departments = User.objects.filter(
            is_active=True,
            department__isnull=False
        ).values_list('department', flat=True).distinct()
        
        for department in departments:
            dept_assignments = SurveyAssignment.objects.filter(reviewer__department=department)
            dept_completed = dept_assignments.filter(status='completed').count()
            dept_rate = (dept_completed / dept_assignments.count() * 100) if dept_assignments.exists() else 0
            participation_by_department[department] = {
                'total': dept_assignments.count(),
                'completed': dept_completed,
                'rate': dept_rate
            }
        
        data = {
            'overall_participation_rate': participation_rate,
            'total_assignments': total_assignments,
            'completed_assignments': completed_assignments,
            'participation_by_role': participation_by_role,
            'participation_by_department': participation_by_department
        }
        
        self._cache_data(cache_key, data)
        return data
    
    def get_admin_dashboard_data(self):
        """
        Get dashboard data for admin users.
        """
        return {
            'organizational_analytics': self.get_organizational_analytics(),
            'participation_metrics': self.get_participation_metrics(),
            'recent_surveys': self._get_recent_surveys(),
            'system_health': self._get_system_health_metrics()
        }
    
    def get_user_dashboard_data(self, user_id):
        """
        Get dashboard data for regular users.
        """
        return {
            'individual_analytics': self.get_individual_analytics(user_id),
            'pending_surveys': self._get_pending_surveys(user_id),
            'recent_activity': self._get_recent_activity(user_id)
        }
    
    def get_widget_data(self, widget):
        """
        Get data for a specific dashboard widget.
        """
        data_source = widget.data_source
        data_config = widget.data_config
        
        if data_source == 'survey_stats':
            return self._get_survey_stats_data(data_config)
        elif data_source == 'competency_scores':
            return self._get_competency_scores_data(data_config)
        elif data_source == 'participation_rates':
            return self._get_participation_rates_data(data_config)
        else:
            return {}
    
    def export_survey_responses(self, survey_ids, date_from=None, date_to=None):
        """
        Export survey responses data.
        """
        responses = Response.objects.all()
        
        if survey_ids:
            responses = responses.filter(survey_assignment__survey_id__in=survey_ids)
        
        if date_from:
            responses = responses.filter(submitted_at__gte=date_from)
        
        if date_to:
            responses = responses.filter(submitted_at__lte=date_to)
        
        export_data = []
        for response in responses:
            export_data.append({
                'survey_title': response.survey_assignment.survey.title,
                'reviewee': response.survey_assignment.reviewee.full_name,
                'reviewer': response.survey_assignment.reviewer.full_name,
                'relationship_type': response.survey_assignment.relationship_type,
                'question_text': response.question.question_text,
                'answer_value': response.answer_value,
                'answer_text': response.answer_text,
                'submitted_at': response.submitted_at.isoformat()
            })
        
        return export_data
    
    def export_user_data(self, user_ids):
        """
        Export user data.
        """
        users = User.objects.filter(id__in=user_ids) if user_ids else User.objects.all()
        
        export_data = []
        for user in users:
            export_data.append({
                'id': user.id,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'role': user.role,
                'department': user.department,
                'job_title': user.job_title,
                'is_active': user.is_active,
                'created_at': user.created_at.isoformat()
            })
        
        return export_data
    
    def export_analytics_data(self, date_from=None, date_to=None):
        """
        Export analytics data.
        """
        # This would export aggregated analytics data
        # Implementation depends on specific requirements
        return []
    
    # Private helper methods
    
    def _get_cached_data(self, cache_key):
        """Get data from cache if not expired."""
        try:
            cache_entry = AnalyticsCache.objects.get(cache_key=cache_key)
            if not cache_entry.is_expired():
                return cache_entry.cache_data
            else:
                cache_entry.delete()
        except AnalyticsCache.DoesNotExist:
            pass
        return None
    
    def _cache_data(self, cache_key, data):
        """Cache data with expiration."""
        expires_at = timezone.now() + self.cache_duration
        
        AnalyticsCache.objects.update_or_create(
            cache_key=cache_key,
            defaults={
                'cache_data': data,
                'expires_at': expires_at
            }
        )
    
    def _calculate_competency_scores(self, survey_id):
        """Calculate competency scores for a survey."""
        competencies = Question.objects.filter(
            survey_id=survey_id,
            is_competency_based=True
        ).values('competency_category').distinct()
        
        competency_scores = {}
        for competency in competencies:
            category = competency['competency_category']
            responses = Response.objects.filter(
                survey_assignment__survey_id=survey_id,
                question__competency_category=category
            )
            
            if responses.exists():
                scores = [r.answer_value for r in responses if r.answer_value is not None]
                if scores:
                    competency_scores[category] = {
                        'average_score': sum(scores) / len(scores),
                        'total_responses': len(scores),
                        'min_score': min(scores),
                        'max_score': max(scores)
                    }
        
        return competency_scores
    
    def _get_survey_trend_data(self, survey_id):
        """Get trend data for a survey."""
        # Implementation for trend analysis
        return []
    
    def _calculate_user_average_scores(self, user_id):
        """Calculate average scores for a user."""
        # Implementation for user score calculation
        return {}
    
    def _get_user_competency_trends(self, user_id):
        """Get competency trends for a user."""
        # Implementation for user trends
        return {}
    
    def _identify_strengths_and_gaps(self, user_id):
        """Identify strengths and development areas for a user."""
        # Implementation for strengths/gaps analysis
        return [], []
    
    def _get_peer_comparison(self, user_id):
        """Get peer comparison data for a user."""
        # Implementation for peer comparison
        return {}
    
    def _calculate_department_performance(self):
        """Calculate department performance metrics."""
        # Implementation for department analysis
        return {}
    
    def _identify_organizational_gaps(self):
        """Identify organizational competency gaps."""
        # Implementation for organizational gap analysis
        return {}
    
    def _calculate_engagement_metrics(self):
        """Calculate engagement metrics."""
        # Implementation for engagement analysis
        return {}
    
    def _get_organizational_trends(self):
        """Get organizational trend analysis."""
        # Implementation for organizational trends
        return {}
    
    def _get_recent_surveys(self):
        """Get recent surveys for admin dashboard."""
        return Survey.objects.order_by('-created_at')[:5].values('id', 'title', 'status', 'created_at')
    
    def _get_system_health_metrics(self):
        """Get system health metrics."""
        return {
            'active_surveys': Survey.objects.filter(status='active').count(),
            'pending_assignments': SurveyAssignment.objects.filter(status='pending').count(),
            'total_users': User.objects.filter(is_active=True).count()
        }
    
    def _get_pending_surveys(self, user_id):
        """Get pending surveys for a user."""
        return SurveyAssignment.objects.filter(
            reviewer_id=user_id,
            status='pending'
        ).values('id', 'survey__title', 'assigned_at')
    
    def _get_recent_activity(self, user_id):
        """Get recent activity for a user."""
        return Response.objects.filter(
            survey_assignment__reviewer_id=user_id
        ).order_by('-submitted_at')[:5].values('question__question_text', 'submitted_at')
    
    def _get_survey_stats_data(self, config):
        """Get survey statistics data for widgets."""
        # Implementation for survey stats widget
        return {}
    
    def _get_competency_scores_data(self, config):
        """Get competency scores data for widgets."""
        # Implementation for competency scores widget
        return {}
    
    def _get_participation_rates_data(self, config):
        """Get participation rates data for widgets."""
        # Implementation for participation rates widget
        return {}


class ReportGenerationService:
    """
    Service class for report generation.
    """
    
    def generate_individual_report(self, user_id, survey_id):
        """Generate individual 360° report."""
        # Implementation for individual report generation
        pass
    
    def generate_team_report(self, department, survey_id):
        """Generate team summary report."""
        # Implementation for team report generation
        pass
    
    def generate_organizational_report(self, survey_id):
        """Generate organizational report."""
        # Implementation for organizational report generation
        pass
