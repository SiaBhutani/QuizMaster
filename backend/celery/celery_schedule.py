from celery.schedules import crontab
from flask import current_app as app
from backend.celery.tasks import daily_user_reminder, send_monthly_user_report

celery_app = app.extensions['celery']

@celery_app.on_after_configure.connect
def setup_periodic_tasks(sender, **kwargs):
    #Daily Reminders
    sender.add_periodic_task(
            crontab(hour=1,minute=26),
            daily_user_reminder.s(),
            name='daily_user_reminder'
        )
    
    #Monthly Reminders
    sender.add_periodic_task(
        crontab(minute=26, hour=1, day_of_month=31),
        send_monthly_user_report.s(),
        name='monthly_user_activity_report'
    )