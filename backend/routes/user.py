import flask
import werkzeug.security
from db import get_cursor

user_bp = flask.Blueprint("user", __name__)

@user_bp.route("/login", methods=["POST"])
def login():
    data = flask.request.json
    
    with get_cursor() as cursor:
        query = "SELECT password FROM users WHERE username = %s"
        cursor.execute(query, (data["username"], ))
        password = cursor.fetchone()

    if password is None or not werkzeug.security.check_password_hash(password[0], data["password"]): 
        return "Fail"
    else:
        flask.session["username"] = data["username"]
        return "Success"
       

@user_bp.route('/register', methods=['POST'])
def register():
    data = flask.request.json

    with get_cursor(True) as cursor:
        update = "INSERT INTO users VALUES(%s, %s)"
        try:
            cursor.execute(update, (data["username"], werkzeug.security.generate_password_hash(data["password"])))
            return "Success"
        except:
            return "Fail"
        