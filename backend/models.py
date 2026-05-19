from flask_sqlalchemy import SQLAlchemy
from flask_security import UserMixin, RoleMixin
from sqlalchemy import event, ForeignKey, Engine
import sqlite3

db = SQLAlchemy()

# Enable foreign keys for SQLite
@event.listens_for(Engine, "connect")
def enable_sqlite_foreign_keys(dbapi_connection, connection_record):
    if isinstance(dbapi_connection, sqlite3.Connection):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON;")
        cursor.close()

class User(db.Model, UserMixin):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String, nullable=False, unique=True)
    password = db.Column(db.String, nullable=False)
    fullname = db.Column(db.String, nullable=False)
    qualification = db.Column(db.String)
    dob = db.Column(db.Date)
    active = db.Column(db.Boolean)
    fs_uniquifier = db.Column(db.String, nullable=False)

    roles = db.relationship('Role', secondary='user_roles', backref='users')
    score = db.relationship('Score', backref='user', passive_deletes=True)

class Role(db.Model, RoleMixin):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), unique=True, nullable=False)
    description = db.Column(db.String)

class UserRoles(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, ForeignKey('user.id', ondelete='CASCADE', name='fk_user_roles_user'))
    role_id = db.Column(db.Integer, ForeignKey('role.id', ondelete='CASCADE', name='fk_user_roles_role'))

class Subject(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String, nullable=False)
    description = db.Column(db.String, nullable=False)

    chapters = db.relationship('Chapter', backref='subject', cascade='all, delete-orphan', passive_deletes=True)

class Chapter(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String, nullable=False)
    description = db.Column(db.String, nullable=False)
    subject_id = db.Column(db.Integer, ForeignKey('subject.id', ondelete='CASCADE', name='fk_chapter_subject'))

    quizzes = db.relationship('Quiz', backref='chapter', cascade='all, delete-orphan', passive_deletes=True)

class Quiz(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    chapter_id = db.Column(db.Integer, ForeignKey('chapter.id', ondelete='CASCADE', name='fk_quiz_chapter'))
    name = db.Column(db.String, nullable=False)
    description = db.Column(db.String)
    date_of_quiz = db.Column(db.Date, nullable=False)
    time_duration = db.Column(db.Time, nullable=False)
    remarks = db.Column(db.Text)

    questions = db.relationship('Question', backref='quiz', cascade='all, delete-orphan', passive_deletes=True)
    scores = db.relationship('Score', backref='quiz', passive_deletes=True)

class Question(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    quiz_id = db.Column(db.Integer, ForeignKey('quiz.id', ondelete='CASCADE', name='fk_question_quiz'))
    question_statement = db.Column(db.Text, nullable=False)
    option1 = db.Column(db.String, nullable=False)
    option2 = db.Column(db.String, nullable=False)
    option3 = db.Column(db.String, nullable=False)
    option4 = db.Column(db.String, nullable=False)
    correct_option = db.Column(db.String, nullable=False)

class Score(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    quiz_id = db.Column(db.Integer, ForeignKey('quiz.id', ondelete='CASCADE', name='fk_score_quiz'))
    user_id = db.Column(db.Integer, ForeignKey('user.id', ondelete='CASCADE', name='fk_score_user'))
    timestamp = db.Column(db.DateTime, nullable=False)
    total_score = db.Column(db.Integer, nullable=False)