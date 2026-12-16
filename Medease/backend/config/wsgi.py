import os
from pathlib import Path

from django.core.management import call_command
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

application = get_wsgi_application()

if os.environ.get('VERCEL') and not Path('/tmp/db.sqlite3').exists():
    call_command('migrate', interactive=False)
    call_command('seed_medicines', '--with-orders')

app = application
