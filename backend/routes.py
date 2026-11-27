from flask import Blueprint, request, jsonify
from models import ScoreModel

api_blueprint = Blueprint('api', __name__, url_prefix='/api')

@api_blueprint.route('/scores', methods=['POST'])
def save_score():
    data = request.get_json() or {}
    player_name = data.get('player_name', '').strip()
    score = data.get('score')

    if not player_name:
        return jsonify({'error': 'Player name is required'}), 400

    if score is None or not isinstance(score, (int, float)):
        return jsonify({'error': 'Valid score is required'}), 400

    try:
        ScoreModel.save_score(player_name, int(score))
        return jsonify({'message': 'Score saved successfully'}), 201
    except Exception as e:
        return jsonify({'error': f'Failed to save score: {str(e)}'}), 500

@api_blueprint.route('/scores', methods=['GET'])
def get_scores():
    try:
        scores = ScoreModel.get_top_scores(limit=10)
        return jsonify(scores), 200
    except Exception as e:
        return jsonify({'error': f'Failed to retrieve scores: {str(e)}'}), 500
