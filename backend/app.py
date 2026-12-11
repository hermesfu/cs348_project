import flask
from flask_cors import CORS
import os
from routes.user import user_bp
from routes.player import player_bp
from routes.roster import roster_bp

app = flask.Flask(__name__, static_folder="dist")
app.secret_key = os.getenv("SECRET_KEY")
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=True,
)
app.register_blueprint(user_bp)
app.register_blueprint(player_bp)
app.register_blueprint(roster_bp)
CORS(app, supports_credentials=True, origins=["http://localhost:5173"],
     methods=["GET", "POST", "PUT", "PATCH", "DELETE", "QUERY", "OPTIONS"])

@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_react(path):
    if path and os.path.exists(os.path.join(app.static_folder, path)):
        return flask.send_from_directory(app.static_folder, path)
    return flask.send_from_directory(app.static_folder, "index.html")

@app.route("/")
def home():
    return "Hello World"

if __name__ == '__main__':
    app.run(debug=True)