import flask
from db import get_cursor

player_bp = flask.Blueprint("player", __name__)

@player_bp.route('/get/players', methods=['POST'])
def get_players():
    request_data = flask.request.json
    args = (request_data['position'], request_data['team'], request_data['sort_column'], request_data['sort_order'])
    columns, rows = [], []
    with get_cursor() as cursor:
        cursor.callproc('player_list', args)
        for result in cursor.stored_results():
            columns = [col[0] for col in result.description]
            rows.extend(dict(zip(columns, row)) for row in result.fetchall())
    return flask.jsonify({"columns": columns, "data": rows})

@player_bp.route('/get/teams', methods=['GET'])
def get_teams():
    teams = ["All"]
    with get_cursor() as cursor:
        cursor.execute('SELECT DISTINCT professional_team FROM players')
        for team in cursor:
            teams.append(team[0])
    return ",".join(teams)

@player_bp.route('/get/positions', methods=['GET'])
def get_positions():
    positions = []
    with get_cursor() as cursor:
        cursor.execute('SELECT DISTINCT position FROM positions')
        for team in cursor:
            positions.append(team[0])
    return ",".join(positions)

@player_bp.route('/add/player', methods=['POST'])
def add_player():
    data = flask.request.json
    username = flask.session["username"]
    with get_cursor(commit=True) as cursor:
        #check available spot
        query1 = "SELECT player_id FROM rosters WHERE username = %s AND position = %s"
        cursor.execute(query1, (username, data["position"]))
        result = cursor.fetchone()
        if result:
            return "Fail"

        #check free agent
        query2 = "SELECT username FROM rosters WHERE player_id = %s"
        cursor.execute(query2, (data["player_id"],))
        result = cursor.fetchone()
        if result:
            return "Fail"

        transaction = "INSERT INTO rosters VALUES(%s, %s, %s)"
        try:
            cursor.execute(transaction, (data["player_id"], username, data["position"]))
            return "Success"
        except:
            return "Fail"