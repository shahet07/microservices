from flask import Flask, jsonify, request
import os
import time
import requests
import psycopg2
from psycopg2.extras import RealDictCursor

app = Flask(__name__)

DB_NAME = os.getenv("POSTGRES_DB", "orders_db")
DB_USER = os.getenv("POSTGRES_USER", "postgres")
DB_PASSWORD = os.getenv("POSTGRES_PASSWORD", "password")
DB_HOST = os.getenv("POSTGRES_HOST", "order-db")
DB_PORT = os.getenv("POSTGRES_PORT", "5432")
USER_SERVICE_URL = os.getenv("USER_SERVICE_URL", "http://user-service:5001")
PRODUCT_SERVICE_URL = os.getenv("PRODUCT_SERVICE_URL", "http://product-service:5002")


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
        CREATE TABLE IF NOT EXISTS orders (
            id SERIAL PRIMARY KEY,
            user_id INT NOT NULL,
            product_id TEXT NOT NULL,
            product_name TEXT NOT NULL,
            unit_price NUMERIC(10, 2) NOT NULL,
            quantity INT NOT NULL,
            total NUMERIC(10, 2) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """
    )


@app.get("/health")
def health():
    return jsonify({"status": "ok", "service": "order-service"})


@app.get("/orders")
def get_orders():
    with conn.cursor() as cursor:
        cursor.execute(
            """
            SELECT id, user_id, product_id, product_name, unit_price, quantity, total, created_at
            FROM orders
            ORDER BY id DESC;
            """
        )
        orders = cursor.fetchall()
    return jsonify(orders)


@app.post("/orders")
def create_order():
    data = request.get_json(silent=True) or {}
    user_id = data.get("user_id")
    product_id = data.get("product_id")
    quantity = data.get("quantity", 1)

    if not user_id or not product_id:
        return jsonify({"error": "user_id and product_id are required"}), 400

    try:
        quantity = int(quantity)
    except ValueError:
        return jsonify({"error": "quantity must be an integer"}), 400

    if quantity <= 0:
        return jsonify({"error": "quantity must be greater than 0"}), 400

    user_resp = requests.get(f"{USER_SERVICE_URL}/users/{user_id}", timeout=5)
    if user_resp.status_code != 200:
        return jsonify({"error": "invalid user_id"}), 400

    product_resp = requests.get(f"{PRODUCT_SERVICE_URL}/products/{product_id}", timeout=5)
    if product_resp.status_code != 200:
        return jsonify({"error": "invalid product_id"}), 400

    product = product_resp.json()
    product_name = product.get("name", "Unknown")
    unit_price = float(product.get("price", 0))
    total = round(unit_price * quantity, 2)

    with conn.cursor() as cursor:
        cursor.execute(
            """
            INSERT INTO orders (user_id, product_id, product_name, unit_price, quantity, total)
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING id, user_id, product_id, product_name, unit_price, quantity, total, created_at;
            """,
            (user_id, product_id, product_name, unit_price, quantity, total),
        )
        order = cursor.fetchone()

    return jsonify({"message": "Order placed", "order": order}), 201


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5003)
