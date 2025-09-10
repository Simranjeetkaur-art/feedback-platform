"""
WSGI config for feedback360 project.
"""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'feedback360.settings')

application = get_wsgi_application()
