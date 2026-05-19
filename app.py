from flask import Flask
from backend.config import LocalDevelopmentConfig
from backend.models import db, User, Role
from flask_security import Security, SQLAlchemyUserDatastore, auth_required
from flask_migrate import Migrate
from flask_caching import Cache
from backend.celery.celery_factory import celery_init_app
import flask_excel as excel

def createApp():
    app = Flask(__name__,template_folder='frontend', static_folder='frontend', static_url_path='/static')

    app.config.from_object(LocalDevelopmentConfig)
    app.config['SECURITY_TOKEN_MAX_AGE'] = 3600

    db.init_app(app)
    migrate = Migrate(app, db)

    #cache init
    cache = Cache(app)

    #flask-excel
    excel.init_excel(app)

    #flask-security
    datastore = SQLAlchemyUserDatastore(db, User, Role)
    app.cache = cache

    app.security = Security(app, datastore=datastore, register_blueprint=False)
    app.app_context().push()

    from backend.resources import api
    #flask-restful init
    api.init_app(app)

    return app

app = createApp()

celery_app = celery_init_app(app)
import backend.celery.celery_schedule

from backend.create_initial_data import create_initial_data
create_initial_data(app)

from backend.routes import routes_bp
app.register_blueprint(routes_bp)

if(__name__ == '__main__'):
    app.run(debug=True)