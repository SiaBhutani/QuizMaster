from datetime import date
from flask import current_app as app
from backend.models import db
from flask_security import SQLAlchemyUserDatastore, hash_password

def create_initial_data(app):
    with app.app_context():
        db.create_all()

        userdatastore : SQLAlchemyUserDatastore = app.security.datastore
        userdatastore.find_or_create_role(name = 'admin', description = 'superuser')
        userdatastore.find_or_create_role(name = 'user', description = 'general user')

        if (not userdatastore.find_user(email = 'admin@study.iitm.ac.in')):
            userdatastore.create_user(email = 'admin@study.iitm.ac.in', password = hash_password('pass'), fullname = "Admin",qualification = None,dob=None, roles = ['admin'])
        
        if (not userdatastore.find_user(email = 'user01@study.iitm.ac.in')):
            userdatastore.create_user(email = 'user01@study.iitm.ac.in', password = hash_password('pass'),fullname = 'User01',qualification = '10th',dob = date.fromisoformat('2010-02-10'), roles = ['user'])

        db.session.commit() 