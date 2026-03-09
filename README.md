# HW8 Enhanced - Dockerized eCommerce Microservices

This project extends the HW8 foundation into a **3-tier architecture**:

- Presentation tier: `frontend` (Nginx static app)
- Service tier: `user-service` (Flask), `product-service` (Node/Express), `order-service` (Flask)
- Data tier: `user-db` (PostgreSQL), `product-db` (MongoDB), `order-db` (PostgreSQL)

## Professional Improvements Added

- Multi-page frontend with separated pages and scripts:
  - `/index.html` (overview)
  - `/users.html` (user management)
  - `/products.html` (product management)
  - `/orders.html` (order management)
- Richer animations (floating ambient effects, reveal-on-scroll cards, page transitions)
- Better validation and structured API responses
- Service health endpoints
- Order service checks user/product existence before order creation
- Cleaner styling and responsive layout

## Project Structure

```
assignment_microservices_pro/
  frontend/
  user-service/
  product-service/
  order-service/
  docker-compose.yml
```

## Run

```bash
cd /Users/shahet07/Documents/assignment_microservices_pro
docker compose up --build -d
```

Open:

- UI: <http://localhost:8080>
- Users page: <http://localhost:8080/users.html>
- Products page: <http://localhost:8080/products.html>
- Orders page: <http://localhost:8080/orders.html>
- User API: <http://localhost:5001/users>
- Product API: <http://localhost:5002/products>
- Order API: <http://localhost:5003/orders>

## API Test Commands

```bash
# Add user
curl -X POST http://localhost:5001/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Het Shah","email":"het@example.com"}'

# Add product
curl -X POST http://localhost:5002/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Laptop","description":"14-inch","category":"Electronics","price":999.99,"stock":7}'

# Get products and copy one _id for order
curl -X GET http://localhost:5002/products

# Place order (replace product_id)
curl -X POST http://localhost:5003/orders \
  -H "Content-Type: application/json" \
  -d '{"user_id":1,"product_id":"REPLACE_WITH_PRODUCT_ID","quantity":2}'

# Retrieve orders
curl -X GET http://localhost:5003/orders
```

## Commands for Assignment Screenshots

```bash
# 1. Start all services
docker compose up -d

# 2. Show running containers
docker ps

# 3. User-service logs
docker logs assignment_microservices_pro-user-service-1

# 4. Show postgres DB names
docker inspect assignment_microservices_pro-user-db-1 | grep POSTGRES_DB
docker inspect assignment_microservices_pro-order-db-1 | grep POSTGRES_DB

# 5. Inspect users table
docker exec -it assignment_microservices_pro-user-db-1 psql -U postgres -d users_db -c "SELECT * FROM users;"

# 6. Inspect orders table
docker exec -it assignment_microservices_pro-order-db-1 psql -U postgres -d orders_db -c "SELECT * FROM orders;"

# 7. Inspect Mongo products
docker exec -it assignment_microservices_pro-product-db-1 mongosh --eval "use products; db.products.find().pretty()"

# 8. Shut down
docker compose down
```

## Why two DB types?

- PostgreSQL fits user/order transactional and relational consistency.
- MongoDB fits flexible product documents.
- This demonstrates polyglot persistence and service-level database ownership.
