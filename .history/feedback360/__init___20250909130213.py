# This will make sure the app is always imported when
# Django starts so that shared_task will use this app.
# Import celery app when Django is ready
import os
if os.environ.get('DJANGO_SETTINGS_MODULE'):
    from .celery import app as celery_app
    __all__ = ('celery_app',)