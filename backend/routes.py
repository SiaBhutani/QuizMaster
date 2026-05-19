from flask import current_app as app, jsonify, render_template,request,Blueprint,send_file
from flask_security import auth_required, verify_password,hash_password,current_user
from backend.models import db,User
from datetime import datetime,date
from backend.celery.tasks import add,create_csv, user_performance
from celery.result import AsyncResult

datastore = app.security.datastore
cache=app.cache
last_seen = {}

routes_bp = Blueprint('routes_bp', __name__)

@routes_bp.route('/')
def index():
    return render_template('index.html')

@app.get('/celery')
def celery():
    task = add.delay(10,20)
    return {'task_id' : task.id}

@app.get('/get-celery-data/<id>')
def getData(id):
    result = AsyncResult(id)

    if result.ready():
        return {'result' : result.result}
    else:
        return {'message' : 'task not ready'}, 405
    
@auth_required('token')
@app.get('/create-csv')
def createCSV():
    task = create_csv.delay(current_user.id)
    return {'task_id' : task.id}, 200

@auth_required('token')
@app.get('/get-csv/<task_id>')
def getCSV(task_id):
    result = AsyncResult(task_id)

    if result.ready():
        return send_file(f'./backend/celery/user-downloads/{result.result}'),200
    else:
        return {'message' : 'task not ready'}, 405
    
@auth_required('token')
@app.get('/admin-create-csv')
def adminCreateCSV():
    task = user_performance.delay()
    return {'task_id' : task.id}, 200

@auth_required('token')
@app.get('/admin-get-csv/<task_id>')
def adminGetCSV(task_id):
    result = AsyncResult(task_id)

    if result.ready():
        return send_file(f'./backend/celery/admin-downloads/{result.result}'),200
    else:
        return {'message' : 'task not ready'}, 405

@app.get('/cache')
@cache.cached(timeout=5)
def cache():
    return {'time' : str(datetime.now())}

@app.get('/')
def home():
    return render_template('index.html')

@app.get('/protected')
@auth_required('token')
def protected():
    return '<h1>only accessible by auth users</h1>'

@app.post('/login')
def login():
    data = request.get_json()

    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({"message": "Invalid inputs"}), 400

    user = User.query.filter_by(email=email).first()

    if not user:
        return jsonify({"message": "Invalid email"}), 404

    if not user.active:
        return jsonify({"message": "Your account has been deactivated. Please contact admin."}), 403

    if verify_password(password, user.password):
        return jsonify({
            'token': user.get_auth_token(),
            'id': user.id,
            'fullname': user.fullname,
            'email': user.email,
            'role': user.roles[0].name if user.roles else None
        }), 200

    return jsonify({"message": "Wrong password"}), 401


@app.post('/register')
def register():
    data = request.get_json()
    print("Received data:", data)  # Debugging

    email = data.get('email')
    password = data.get('password')
    fullname = data.get('fullname')
    qualification = data.get('qualification')
    dob = data.get('dob')

    if not email or not password:
        return jsonify({"message": "invalid inputs"}), 400

    user = datastore.find_user(email=email)
    if user:
        return jsonify({"message": "user already exists"}), 400

    try:
        datastore.create_user(
            email=email,
            password=hash_password(password),
            roles=['user'],
            active=True,
            fullname=fullname,
            qualification=qualification,
            dob=date.fromisoformat(dob)
        )
        db.session.commit()
        return jsonify({'message': 'user created'}), 200

    except Exception as e:
        db.session.rollback()
        print("Exception:", e)
        return jsonify({'message': f'error creating user: {str(e)}'}), 400
