"""
Celery tasks for surveys app.
"""
from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings
from django.template.loader import render_to_string
from .models import SurveyAssignment


@shared_task
def send_survey_reminder(assignment_id):
    """
    Send reminder email for a survey assignment.
    """
    try:
        assignment = SurveyAssignment.objects.get(id=assignment_id)
        
        # Check if assignment is still pending
        if assignment.status != 'pending':
            return f"Assignment {assignment_id} is not pending, skipping reminder."
        
        # Prepare email content
        subject = f"Reminder: Complete your 360° feedback for {assignment.reviewee.full_name}"
        
        context = {
            'reviewer_name': assignment.reviewer.first_name,
            'reviewee_name': assignment.reviewee.full_name,
            'survey_title': assignment.survey.title,
            'survey_url': f"{settings.FRONTEND_URL}/survey/{assignment.id}",
            'deadline': assignment.survey.end_date.strftime('%B %d, %Y'),
        }
        
        message = render_to_string('emails/survey_reminder.txt', context)
        html_message = render_to_string('emails/survey_reminder.html', context)
        
        # Send email
        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL,
            [assignment.reviewer.email],
            html_message=html_message,
            fail_silently=False,
        )
        
        return f"Reminder sent successfully for assignment {assignment_id}"
        
    except SurveyAssignment.DoesNotExist:
        return f"Assignment {assignment_id} not found"
    except Exception as e:
        return f"Error sending reminder for assignment {assignment_id}: {str(e)}"


@shared_task
def send_survey_notification(assignment_id, notification_type):
    """
    Send various types of survey notifications.
    """
    try:
        assignment = SurveyAssignment.objects.get(id=assignment_id)
        
        if notification_type == 'assigned':
            subject = f"New 360° feedback request for {assignment.reviewee.full_name}"
            template_txt = 'emails/survey_assigned.txt'
            template_html = 'emails/survey_assigned.html'
        elif notification_type == 'completed':
            subject = f"360° feedback completed for {assignment.reviewee.full_name}"
            template_txt = 'emails/survey_completed.txt'
            template_html = 'emails/survey_completed.html'
        elif notification_type == 'deadline_approaching':
            subject = f"Deadline approaching: 360° feedback for {assignment.reviewee.full_name}"
            template_txt = 'emails/deadline_approaching.txt'
            template_html = 'emails/deadline_approaching.html'
        else:
            return f"Unknown notification type: {notification_type}"
        
        context = {
            'reviewer_name': assignment.reviewer.first_name,
            'reviewee_name': assignment.reviewee.full_name,
            'survey_title': assignment.survey.title,
            'survey_url': f"{settings.FRONTEND_URL}/survey/{assignment.id}",
            'deadline': assignment.survey.end_date.strftime('%B %d, %Y'),
        }
        
        message = render_to_string(template_txt, context)
        html_message = render_to_string(template_html, context)
        
        # Send email
        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL,
            [assignment.reviewer.email],
            html_message=html_message,
            fail_silently=False,
        )
        
        return f"{notification_type} notification sent successfully for assignment {assignment_id}"
        
    except SurveyAssignment.DoesNotExist:
        return f"Assignment {assignment_id} not found"
    except Exception as e:
        return f"Error sending {notification_type} notification for assignment {assignment_id}: {str(e)}"


@shared_task
def process_survey_completion(assignment_id):
    """
    Process survey completion and trigger related actions.
    """
    try:
        assignment = SurveyAssignment.objects.get(id=assignment_id)
        
        # Check if survey is fully completed
        total_assignments = assignment.survey.survey_assignments.count()
        completed_assignments = assignment.survey.survey_assignments.filter(status='completed').count()
        
        if completed_assignments >= total_assignments:
            # Survey is fully completed, trigger report generation
            from analytics.tasks import generate_survey_report
            generate_survey_report.delay(assignment.survey.id)
        
        return f"Survey completion processed for assignment {assignment_id}"
        
    except SurveyAssignment.DoesNotExist:
        return f"Assignment {assignment_id} not found"
    except Exception as e:
        return f"Error processing survey completion for assignment {assignment_id}: {str(e)}"


@shared_task
def send_deadline_reminders():
    """
    Send deadline reminders for surveys ending soon.
    """
    from django.utils import timezone
    from datetime import timedelta
    
    # Find surveys ending in the next 24 hours
    deadline_threshold = timezone.now() + timedelta(hours=24)
    
    pending_assignments = SurveyAssignment.objects.filter(
        status='pending',
        survey__end_date__lte=deadline_threshold,
        survey__end_date__gt=timezone.now()
    )
    
    reminders_sent = 0
    for assignment in pending_assignments:
        send_survey_notification.delay(assignment.id, 'deadline_approaching')
        reminders_sent += 1
    
    return f"Sent {reminders_sent} deadline reminders"


@shared_task
def cleanup_expired_surveys():
    """
    Clean up expired surveys and assignments.
    """
    from django.utils import timezone
    
    # Mark expired assignments
    expired_assignments = SurveyAssignment.objects.filter(
        status__in=['pending', 'in_progress'],
        survey__end_date__lt=timezone.now()
    )
    
    updated_count = expired_assignments.update(status='expired')
    
    return f"Marked {updated_count} assignments as expired"
