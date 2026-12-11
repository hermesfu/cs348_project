import flask
from db import get_cursor

roster_bp = flask.Blueprint("roster", __name__)

@roster_bp.route('/get/roster', methods=['POST'])
def get_roster():
    request_data = flask.request.json
    username = flask.session['username']
    args = (username, request_data['team'], request_data['sort_column'], request_data['sort_order'])
    columns, rows = [], []
    with get_cursor() as cursor:
        cursor.callproc('roster_list', args)
        for result in cursor.stored_results():
            columns = [col[0] for col in result.description]
            rows.extend(dict(zip(columns, row)) for row in result.fetchall())
    return flask.jsonify({"columns": columns, "data": rows})

@roster_bp.route('/summary/roster', methods=['POST'])
def summary_roster():
    request_data = flask.request.json
    username = flask.session['username']
    args = (username, request_data['team'])
    columns, rows = [], []
    with get_cursor() as cursor:
        cursor.callproc('roster_summary', args)
        for result in cursor.stored_results():
            columns = [col[0] for col in result.description]
            rows.extend(dict(zip(columns, row)) for row in result.fetchall())
    return flask.jsonify({"columns": columns, "data": rows})

@roster_bp.route('/get/teams/roster', methods=['GET'])
def get_teams():
    username = flask.session['username']
    teams = ["All"]
    with get_cursor() as cursor:
        query = "SELECT DISTINCT professional_team FROM (SELECT * FROM rosters WHERE username = %s) r NATURAL JOIN players"
        cursor.execute(query, (username,))
        for team in cursor:
            teams.append(team[0])
    return ",".join(teams)

@roster_bp.route('/get/leaders', methods=['POST'])
def get_leaders():
    data = flask.request.json
    username = flask.session['username']
    rows = []
    with get_cursor() as cursor:
        cursor.callproc('get_leaders', (username, data['team']))
        for result in cursor.stored_results():
            rows.extend(result.fetchall())
    return flask.jsonify(rows)

@roster_bp.route('/drop/player', methods=['DELETE'])
def drop_player():
    data = flask.request.json
    username = flask.session['username']
    with get_cursor(commit=True) as cursor:
        transaction = "DELETE FROM rosters WHERE username = %s AND player_id = %s"
        try:
            cursor.execute(transaction, (username, data["player_id"]))
            return "Success"
        except:
            return "Fail"

@roster_bp.route('/get/player/positions', methods=['POST'])
def get_player_positions():
    data = flask.request.json
    username = flask.session['username']
    positions = []
    with get_cursor() as cursor:
        query = "SELECT position FROM positions WHERE player_id = %s\
                 EXCEPT SELECT position FROM rosters WHERE username = %s"
        cursor.execute(query, (data['player_id'], username))
        for position in cursor:
            positions.append(position[0])
    return ",".join(positions)

@roster_bp.route('/edit/player', methods=['PATCH'])
def edit_player():
    data = flask.request.json
    username = flask.session['username']
    with get_cursor(commit=True) as cursor:
        transaction = "UPDATE rosters SET position = %s WHERE username = %s AND player_id = %s"
        try:
            cursor.execute(transaction, (data['position'], username, data["player_id"]))
            return "Success"
        except:
            return "Fail"

