from celery import shared_task
import time
import flask_excel
from sqlalchemy import func
from backend.models import User, Score,Quiz,Role,db
from datetime import datetime, timedelta
from backend.celery.mail_service import send_email
from jinja2 import Template

@shared_task(ignore_results = False)
def add(x,y):
    time.sleep(10)
    return x+y

@shared_task(bind = True, ignore_results = False)
def create_csv(self,user_id):
    scores = Score.query.filter_by(user_id=user_id).all()

    task_id = self.request.id
    filename = f'performance_data_{user_id}_{task_id}.csv'

    data_rows = [(score.quiz.name, score.total_score, score.timestamp.strftime('%Y-%m-%d %H:%M:%S')) for score in scores]
    
    final_data = [('Quiz Name', 'Score', 'Attempted On')] + data_rows
    csv_out = flask_excel.make_response_from_array(final_data, file_type='csv')

    with open(f'./backend/celery/user-downloads/{filename}','wb') as file:
        file.write(csv_out.data)

    return filename

@shared_task(bind=True, ignore_results=False)
def user_performance(self):
    task_id = self.request.id
    filename = f'user_performance_{task_id}.csv'

    result = (
        db.session.query(
            User.id,
            User.fullname,
            User.email,
            func.count(Score.id).label("quizzes_taken"),
            func.avg(Score.total_score).label("average_score"),
            func.max(Score.timestamp).label("last_attempted_on")
        )
        .outerjoin(Score, User.id == Score.user_id)
        .join(User.roles)
        .group_by(User.id)
        .filter(Role.name == 'user')
        .all()
    )

    data = [
        ["User ID", "Name", "Email", "Quizzes Taken", "Average Score", "Last Attempted On"]
    ]

    for row in result:
        data.append([
            row.id,
            row.fullname,
            row.email,
            row.quizzes_taken,
            round(row.average_score, 2) if row.average_score else 0,
            row.last_attempted_on.strftime('%Y-%m-%d %H:%M:%S') if row.last_attempted_on else ''
        ])

    csv_out = flask_excel.make_response_from_array(data, file_type='csv')
    with open(f"./backend/celery/admin-downloads/{filename}", "wb") as file:
        file.write(csv_out.data)
        
    return filename

@shared_task(ignore_results=True)
def daily_user_reminder():
    users = User.query.join(User.roles).filter(Role.name == 'user').all()
    today = datetime.now().date()

    new_quizzes = Quiz.query.filter(Quiz.date_of_quiz == today).all()
    if not new_quizzes:
        return 
    for user in users:
        subject = "Daily Quiz Reminder"
        html = f"""
        <h3>Hello {user.fullname},</h3>
        <p>This is a reminder to log in and check the quizzes.New quizzes have been posted!</p>
        <p>Best regards,<br>QuizMaster</p>
        """
        send_email(user.email, subject, html)

@shared_task(ignore_results=True)
def send_monthly_user_report():
    today = datetime.now().date()
    first_day_this_month = today.replace(day=1)
    last_day_prev_month = first_day_this_month - timedelta(days=1)
    start_date = last_day_prev_month.replace(day=1)
    end_date = last_day_prev_month

    users = User.query.join(User.roles).filter(Role.name == 'user').all()

    for user in users:
        scores = (
            Score.query
            .filter(Score.user_id == user.id)
            .filter(Score.timestamp >= start_date)
            .filter(Score.timestamp <= end_date)
            .all()
        )

        if not scores:
            continue  # Skip sending email if no activity

        total_quizzes = len(scores)
        total_score = sum(score.total_score for score in scores)
        avg_score = round(total_score / total_quizzes, 2)

        html = f"""
        <h3>Hello {user.fullname},</h3>
        <p>Here's your activity report for {start_date.strftime('%B %Y')}:</p>
        <ul>
        <li>Quizzes Attempted: {total_quizzes}</li>
        <li>Total Score: {total_score}</li>
        <li>Average Score: {avg_score}</li>
        </ul>
        <p>Keep learning and improving!</p>
        """

        subject = "📊 Your Monthly Quiz Activity Report"
        send_email(user.email, subject, html)
