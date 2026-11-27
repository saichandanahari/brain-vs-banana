from database import get_db_connection

class ScoreModel:
    @staticmethod
    def save_score(player_name: str, score: int):
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO scores (player_name, score) VALUES (?, ?)',
            (player_name.strip(), score)
        )
        conn.commit()
        last_id = cursor.lastrowid
        conn.close()
        return last_id

    @staticmethod
    def get_top_scores(limit: int = 10):
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('''
            SELECT id, player_name, score, created_at
            FROM scores
            ORDER BY score DESC, created_at ASC
            LIMIT ?
        ''', (limit,))
        rows = cursor.fetchall()
        conn.close()
        
        scores = []
        for row in rows:
            scores.append({
                'id': row['id'],
                'player_name': row['player_name'],
                'score': row['score'],
                'created_at': row['created_at']
            })
        return scores
