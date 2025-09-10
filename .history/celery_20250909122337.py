"""
Celery configuration for the 360° feedback platform.
"""
import os
from celery import Celery

# Set the default Django settings module for the 'celery' program.
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'feedback360.settings')

app = Celery('feedback360')

# Using a string here means the worker doesn't have to serialize
# the configuration object to child processes.
app.config_from_object('django.conf:settings', namespace='CELERY')

# Load task modules from all registered Django apps.
app.autodiscover_tasks()

# Celery beat schedule
app.conf.beat_schedule = {
    'send-deadline-reminders': {
        'task': 'surveys.tasks.send_deadline_reminders',
        'schedule': 86400.0,  # Run daily
    },
    'cleanup-expired-surveys': {
        'task': 'surveys.tasks.cleanup_expired_surveys',
        'schedule': 3600.0,  # Run hourly
    },
    'generate-trend-data': {
        'task': 'analytics.tasks.generate_trend_data',
        'schedule': 86400.0,  # Run daily
    },
    'cleanup-old-reports': {
        'task': 'analytics.tasks.cleanup_old_reports',
        'schedule': 604800.0,  # Run weekly
    },
}

app.conf.timezone = 'UTC'

@app.task(bind=True)
def debug_task(self):
    print(f'Request: {self.request!r}')
