from datetime import datetime, date
from flask import request,jsonify,current_app as app
from flask_restful import Api, Resource, fields, marshal_with
from flask_security import auth_required, current_user
from sqlalchemy import func
from backend.models import Subject, Chapter, Quiz, User, Score,Question,db

cache = app.cache
api = Api(prefix='/api')

# ===================== Fields =====================
sub_fields = {
    'id': fields.Integer,
    'name': fields.String,
    'description': fields.String,
    'image_url': fields.String,
}

chapter_fields = {
    'id': fields.Integer,
    'name': fields.String,
    'description': fields.String,
}

quiz_fields = {
    'id': fields.Integer,
    'name': fields.String,
    'description': fields.String,
    'time_duration': fields.String,
    'date_of_quiz': fields.String,
    'chapter_id': fields.Integer
}

quiz_with_questions_fields = {
    'id': fields.Integer,
    'name': fields.String,
    'description': fields.String,
    'time_duration':fields.String,
    'questions': fields.List(fields.Nested({
        'id': fields.Integer,
        'question_statement': fields.String,
        'option1': fields.String,
        'option2': fields.String,
        'option3': fields.String,
        'option4': fields.String,
        'correct_option': fields.String,
    }))
}

user_fields = {
    'id': fields.Integer,
    'fullname': fields.String,
    'email': fields.String,
    'qualification': fields.String,
    'dob': fields.String,
    'active':fields.Boolean,
}

# ===================== Subject =====================
class SubAPI(Resource):
    #@auth_required('token')
    #@cache.memoize(timeout = 5)
    @marshal_with(sub_fields)
    def get(self, sub_id):
        subject = Subject.query.get_or_404(sub_id)
        return subject

    @auth_required('token')
    def delete(self, sub_id):
        subject = Subject.query.get(sub_id)
        if not subject:
            return {"message": "Subject not found"}, 404
        
        db.session.delete(subject)
        db.session.commit()
        return {"message": "Deleted successfully"}, 200

    @auth_required('token')
    def put(self, sub_id):
        data = request.get_json()
        subject = Subject.query.get_or_404(sub_id)
        subject.name = data.get("name", subject.name)
        subject.description = data.get("description", subject.description)
        db.session.commit()
        return {"message": "Updated successfully"}

class SubListAPI(Resource):
    @cache.cached(timeout = 5)
    @marshal_with(sub_fields)
    def get(self):
        return Subject.query.all()

    @auth_required('token')
    def post(self):
        data = request.get_json()
        name = data.get('name')
        description = data.get('description', '')
        if not name:
            return jsonify({'message': 'Subject name is required'}), 400

        subject = Subject(name=name, description=description)
        db.session.add(subject)
        db.session.commit()

        return jsonify({'message': 'Subject added successfully', 'id': subject.id})

# ===================== Chapters =====================
class ChaptersAPI(Resource):
    @auth_required('token')
    @cache.memoize(timeout = 5)
    @marshal_with(chapter_fields)
    def get(self, sub_id):
        try:
            chapters = Chapter.query.filter_by(subject_id=sub_id).all()
            return chapters
        except Exception as e:
            print(f"[ERROR] Failed to load chapters: {e}")
            return {"message": "Internal server error"}, 500

    @auth_required('token')
    def post(self, sub_id):
        data = request.get_json()
        chapter = Chapter(
            name=data.get('name'),
            description=data.get('description'),
            subject_id=sub_id
        )
        db.session.add(chapter)
        db.session.commit()
        return {"message": "Chapter added"}, 201

class ChapterAPI(Resource):
    @auth_required('token')
    @cache.memoize(timeout = 5)
    def get(self, ch_id):
        chapter = Chapter.query.get(ch_id)
        if not chapter:
            return {"message": "Chapter not found"}, 404


        return {
    "id": chapter.id,
    "name": chapter.name,
    "subject_id": chapter.subject_id
}
    def put(self, ch_id):
        data = request.get_json()
        chapter = Chapter.query.get_or_404(ch_id)
        chapter.name = data.get("name", chapter.name)
        chapter.description = data.get("description", chapter.description)
        db.session.commit()
        return {"message": "Chapter updated"}

    @auth_required('token')
    def delete(self, ch_id):
        chapter = Chapter.query.get_or_404(ch_id)
        db.session.delete(chapter)
        db.session.commit()
        return {"message": "Chapter deleted"}

# ===================== Quizzes =====================
class QuizAPI(Resource):
    @auth_required("token")
    @cache.memoize(timeout = 5)
    def get(self, ch_id):
        chapter = Chapter.query.get_or_404(ch_id)

        quizzes = [
            {
                "id": q.id,
                "name": q.name,
                "description": q.description,
                "date_of_quiz": q.date_of_quiz.strftime('%Y-%m-%d') if q.date_of_quiz else None,
                "time_duration": str(q.time_duration) if q.time_duration else None,
            }
            for q in chapter.quizzes
        ]

        return {
            "name": chapter.name,
            "quizzes": quizzes
        }

    @auth_required('token')
    def post(self, ch_id):
        data = request.get_json()

        name = data.get('name')
        description = data.get('description')
        time_str = data.get('time_duration')  

        try:
            time_duration = datetime.strptime(time_str, "%H:%M:%S").time()
        except Exception:
            return {"message": "Invalid time_duration format. Use HH:MM:SS"}, 400

        date_of_quiz = date.today()

        quiz = Quiz(
            name=name,
            description=description,
            chapter_id=ch_id,
            date_of_quiz=date_of_quiz,
            time_duration=time_duration
        )
        db.session.add(quiz)
        db.session.commit()

        return {"message": "Quiz added", "id": quiz.id}, 201

class QuizDetailAPI(Resource):
    @auth_required('token')
    @cache.memoize(timeout = 5)
    @marshal_with(quiz_with_questions_fields)
    def get(self, q_id):
        quiz = Quiz.query.get_or_404(q_id)
        return quiz

    @auth_required('token')
    def delete(self, q_id):
        quiz = Quiz.query.get_or_404(q_id)
        db.session.delete(quiz)
        db.session.commit()
        return {"message": "Quiz deleted"}
    
    @auth_required('token')
    def put(self, q_id):
        quiz = Quiz.query.get_or_404(q_id)
        data = request.get_json()

        quiz.name = data.get('name', quiz.name)
        quiz.description = data.get('description', quiz.description)

        time_str = data.get('time_duration')
        if time_str:
            try:
                quiz.time_duration = datetime.strptime(time_str, "%H:%M:%S").time()
            except Exception:
                return {"message": "Invalid time_duration format. Use HH:MM:SS"}, 400

        db.session.commit()
        return {"message": "Quiz updated successfully"}, 200
    
class AdminQuizAPI(Resource):
    @auth_required("token")
    @cache.memoize(timeout = 5)
    def get(self, ch_id):
        chapter = Chapter.query.get_or_404(ch_id)

        quizzes = [
            {
                "id": quiz.id,
                "name": quiz.name,
                "description": quiz.description,
                "date_of_quiz": quiz.date_of_quiz.strftime('%Y-%m-%d') if quiz.date_of_quiz else None,
                "time_duration": str(quiz.time_duration) if quiz.time_duration else None,
            }
            for quiz in chapter.quizzes
        ]

        return quizzes

# ===================== Questions =====================
class QuizQuestionAPI(Resource):
    @auth_required('token')
    def post(self, quiz_id):
        data = request.get_json()

        required_fields = ['question_statement', 'option1', 'option2', 'option3', 'option4', 'correct_option']
        if not all(field in data and data[field] for field in required_fields):
            return {"message": "All fields are required"}, 400

        question = Question(
            quiz_id=quiz_id,
            question_statement=data['question_statement'],
            option1=data['option1'],
            option2=data['option2'],
            option3=data['option3'],
            option4=data['option4'],
            correct_option=data['correct_option']
        )

        db.session.add(question)
        db.session.commit()
        return {"message": "Question added", "id": question.id}, 201


class QuestionDetailAPI(Resource):
    @auth_required('token')
    def put(self, question_id):
        question = Question.query.get_or_404(question_id)
        data = request.get_json()

        question.question_statement = data.get('question_statement', question.question_statement)
        question.option1 = data.get('option1', question.option1)
        question.option2 = data.get('option2', question.option2)
        question.option3 = data.get('option3', question.option3)
        question.option4 = data.get('option4', question.option4)
        question.correct_option = data.get('correct_option', question.correct_option)

        db.session.commit()
        return {"message": "Question updated successfully"}, 200

    @auth_required('token')
    def delete(self, question_id):
        question = Question.query.get_or_404(question_id)
        db.session.delete(question)
        db.session.commit()
        return {"message": "Question deleted successfully"}, 200


# ===================== Quiz Score =====================
class SaveQuizScoreAPI(Resource):
    @auth_required('token')
    def post(self, quiz_id):
        data = request.get_json()
        total_score = data.get('total_score')
        if total_score is None:
            return {"message": "Invalid score"}, 400

        new_score = Score(
            quiz_id=quiz_id,
            user_id=current_user.id,
            total_score=total_score,
            timestamp=datetime.now()
        )
        db.session.add(new_score)
        db.session.commit()
        return {"message": "Score saved", "total_score": total_score}, 201

class GetQuizScoreAPI(Resource):
    @auth_required('token')
    @cache.memoize(timeout = 5)
    def get(self, quiz_id):
        score = Score.query.filter_by(user_id=current_user.id, quiz_id=quiz_id)\
                           .order_by(Score.timestamp.desc()).first()
        if not score:
            return {"message": "No score found"}, 404
        return {
            "total_score": score.total_score,
            "timestamp": score.timestamp.strftime("%Y-%m-%d %H:%M:%S")
        }

# ===================== Attempts =====================
class UserQuizAttemptsAPI(Resource):
    @auth_required('token')
    @cache.cached(timeout = 5)
    def get(self):
        records = Score.query.filter_by(user_id=current_user.id)\
                             .order_by(Score.timestamp.desc()).all()
        if not records:
            return {"message": "No attempts"}, 404

        attempts = []
        for score in records:
            quiz = Quiz.query.get(score.quiz_id)
            if not quiz:
                continue
            chapter = Chapter.query.get(quiz.chapter_id)
            subject = Subject.query.get(chapter.subject_id) if chapter else None
            attempts.append({
                "quiz_id": quiz.id,
                "quiz_name": quiz.name,
                "total_score": score.total_score,
                "total_marks": len(quiz.questions),
                "timestamp": score.timestamp.strftime("%Y-%m-%d %H:%M:%S"),
                "subject_name": subject.name if subject else "Unknown"
            })
        return attempts, 200

# ===================== Users =====================
class UserAPI(Resource):
    @auth_required('token')
    @cache.cached(timeout = 5)
    @marshal_with(user_fields)
    def get(self):
        users = User.query.all()
        filtered_users = [user for user in users if not any(role.name == 'admin' for role in user.roles)]
        return filtered_users

class ToggleUserActiveAPI(Resource):
    @auth_required('token')
    def post(self, user_id):
        user = User.query.get(user_id)
        if not user:
            return {"message": "User not found."}, 404
        user.active = not user.active
        db.session.commit()
        return {"message": "User status updated.", "active": user.active}, 200

class UserDetailsAPI(Resource):
    @auth_required("token")
    @cache.memoize(timeout = 5)
    def get(self, user_id):
        user = User.query.get_or_404(user_id)
        return {
            'id': user.id,
            'fullname': user.fullname,
            'email': user.email,
            'qualification': user.qualification,
            'dob': user.dob.strftime('%Y-%m-%d') if user.dob else None,
            'active': user.active,
            'roles': [role.name for role in user.roles]
        }
    @auth_required('token')
    def delete(self, user_id):
        user = User.query.get_or_404(user_id)
        db.session.delete(user)
        db.session.commit()
        return {'message': 'User deleted successfully.'}, 200
    
class AdminSummaryAPI(Resource):
    @auth_required('token')
    @cache.cached(timeout = 5)
    def get(self):
       
        total_users = User.query.count()
        total_questions = Question.query.count()
        total_scores = Score.query.count()
        total_subjects = Subject.query.count()

        attempts_by_user = (
            db.session.query(User.fullname, func.count(Score.id))
            .join(Score, Score.user_id == User.id)
            .group_by(User.fullname)
            .all()
        )

        attempts_by_subject = (
            db.session.query(Subject.name, func.count(Score.id))
            .join(Subject.chapters)
            .join(Chapter.quizzes)
            .join(Quiz.scores)
            .group_by(Subject.name)
            .all()
        )

        return {
            "summary": {
                "users": total_users,
                "questions": total_questions,
                "attempts": total_scores,
                "subjects": total_subjects
            },
            "attempt_chart": {
                "labels": [user[0] for user in attempts_by_user],
                "data": [user[1] for user in attempts_by_user]
            },
            "subject_chart": {
                "labels": [subject[0] for subject in attempts_by_subject],
                "data": [subject[1] for subject in attempts_by_subject]
            }
        }

class SubjectWiseTopScoresChartAPI(Resource):
    @auth_required('token')
    @cache.cached(timeout = 5)
    def get(self):
        results = (
        db.session.query(
            Subject.name.label("subject_name"),
            func.max(Score.total_score).label("highest_score")
        )
        .join(Chapter, Chapter.subject_id == Subject.id)
        .join(Quiz, Quiz.chapter_id == Chapter.id)
        .join(Score, Score.quiz_id == Quiz.id)
        .group_by(Subject.name)
        .all()
    )

        data = [{"subject": r.subject_name, "highest_score": r.highest_score} for r in results]
        return jsonify(data)

# ===================== API Routes =====================
api.add_resource(SubListAPI, '/subjects')
api.add_resource(SubAPI, '/subject/<int:sub_id>')
api.add_resource(ChaptersAPI, '/subject/<int:sub_id>/chapters')
api.add_resource(ChapterAPI, '/chapter/<int:ch_id>')
api.add_resource(QuizAPI, '/chapter/<int:ch_id>/quizzes')
api.add_resource(AdminQuizAPI, '/chapter/<int:ch_id>/quiz')
api.add_resource(QuizDetailAPI, '/quiz/<int:q_id>')
api.add_resource(QuizQuestionAPI, '/quiz/<int:quiz_id>/questions')
api.add_resource(QuestionDetailAPI, '/questions/<int:question_id>')
api.add_resource(SaveQuizScoreAPI, '/quiz/<int:quiz_id>/save-score')
api.add_resource(GetQuizScoreAPI, '/quiz/<int:quiz_id>/result')
api.add_resource(UserQuizAttemptsAPI, "/user/quiz-attempts")
api.add_resource(UserAPI, '/users')
api.add_resource(ToggleUserActiveAPI, "/users/<int:user_id>/toggle-active")
api.add_resource(UserDetailsAPI, '/users/<int:user_id>')
api.add_resource(AdminSummaryAPI, '/admin-summary')
api.add_resource(SubjectWiseTopScoresChartAPI,'/admin/subject-wise-chart')
