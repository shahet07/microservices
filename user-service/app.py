from flask import Flask, jsonify, request
import os
import time
import psycopg2
from psycopg2.extras import RealDictCursor

app = Flask(__name__)

DB_NAME = os.getenv("POSTGRES_DB", "users_db")
DB_USER = os.getenv("POSTGRES_USER", "postgres")
DB_PASSWORD = os.getenv("POSTGRES_PASSWORD", "password")
DB_HOST = os.getenv("POSTGRES_HOST", "user-db")
DB_PORT = os.getenv("POSTGRES_PORT", "5432")


def get_connection(max_retries=30, delay=2):
    for attempt in range(1, max_retries + 1):
        try:
            return psycopg2.connect(
                database=DB_NAME,
                user=DB_USER,
                password=DB_PASSWORD,
                host=DB_HOST,
                port=DB_PORT,
                cursor_factory=RealDictCursor,
            )
        except psycopg2.OperationalError:
            if attempt == max_retries:
                raise
            time.sleep(delay)


conn = get_connection()
conn.autocommit = True

with conn.cursor() as cursor:
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """
    )


@app.get("/health")
def health():
    return jsonify({"status": "ok", "service": "user-service"})


@app.get("/users")
def get_users():
    with conn.cursor() as cursor:
        cursor.execute("SELECT id, name, email, created_at FROM users ORDER BY id;")
        users = cursor.fetchall()
    return jsonify(users)


@app.get("/users/<int:user_id>")
def get_user(user_id):
    with conn.cursor() as cursor:
        cursor.execute(
            "SELECT id, name, email, created_at FROM users WHERE id = %s;", (user_id,)
        )
        user = cursor.fetchone()
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify(user)


@app.post("/users")
def create_user():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()

    if not name or not email:
        return jsonify({"error": "name and email are required"}), 400

    try:
        with conn.cursor() as cursor:
            cursor.execute(
                "INSERT INTO users (name, email) VALUES (%s, %s) RETURNING id, name, email, created_at;",
                (name, email),
            )
            user = cursor.fetchone()
        return jsonify({"message": "User added", "user": user}), 201
    except psycopg2.Error as exc:
        if getattr(exc, "pgcode", "") == "23505":
            return jsonify({"error": "email already exists"}), 409
        return jsonify({"error": "database error"}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001)
