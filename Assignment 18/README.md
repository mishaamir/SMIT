# Assignment 18 — Inventory Management System

A beginner-friendly inventory management backend and dynamic dashboard built with Node.js, Express.js, PostgreSQL and Sequelize ORM.

## Features

- Create and view product categories.
- Add, view, update and delete products (CRUD).
- One-to-many relationship: one category has many products; each product belongs to one category.
- Product responses include associated category details.
- Required-field validation and non-negative price/quantity validation.
- Dynamic frontend dashboard with product search, category filter, stock status, summary cards and product CRUD.
- Data is stored in PostgreSQL and remains available after restarting the server.

## Technologies

Node.js, Express.js, PostgreSQL, Sequelize ORM, Postman, pgAdmin, HTML, CSS and JavaScript.

## 1. Prerequisites

Install Node.js and PostgreSQL. During PostgreSQL setup, remember the password you assign to the `postgres` user. pgAdmin is included with the PostgreSQL Windows installer in most setups.

## 2. Create the database

In pgAdmin:
1. Expand **Servers → PostgreSQL → Databases**.
2. Right-click **Databases → Create → Database**.
3. Enter `inventory_db` as the database name.
4. Keep owner as `postgres` and save.

Do not create the products or categories tables manually. Sequelize creates them from the models.

## 3. Install project dependencies

Open this project folder in VS Code and run:

```bash
npm install
```

## 4. Configure environment variables

1. Copy `.env.example`.
2. Rename the copy to `.env`.
3. Enter your actual PostgreSQL password in `DB_PASSWORD`.
4. Keep the database name as `inventory_db`.

Example local settings:

```env
PORT=4000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=inventory_db
DB_USER=postgres
DB_PASSWORD=your_actual_postgresql_password
```

Never upload `.env` to GitHub. The `.gitignore` file already excludes it.

## 5. Start the application

```bash
npm run dev
```

Or:

```bash
node server.js
```

Open the dashboard:

`http://localhost:4000`

Health check:

`http://localhost:4000/api/health`

On startup, the application authenticates with PostgreSQL and runs `sequelize.sync()` to create missing tables. It does not use `force: true`, so it does not drop tables on each restart.

## 6. REST API endpoints

Base URL: `http://localhost:4000`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/categories` | Add a category |
| GET | `/api/categories` | View all categories |
| POST | `/api/products` | Add a product |
| GET | `/api/products` | View all products with category |
| GET | `/api/products/:id` | View one product with category |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

### Add category — POST `/api/categories`

Body → raw → JSON:

```json
{
  "name": "Electronics"
}
```

### Add product — POST `/api/products`

Use a real category ID returned by the category API:

```json
{
  "name": "Wireless Mouse",
  "price": 2500,
  "quantity": 12,
  "categoryId": 1
}
```

### Update product — PUT `/api/products/1`

```json
{
  "name": "Wireless Mouse Pro",
  "price": 3200,
  "quantity": 10,
  "categoryId": 1
}
```

### Delete product — DELETE `/api/products/1`

Use the actual product ID.

## 7. Verify records in pgAdmin

1. Open `inventory_db`.
2. Expand **Schemas → public → Tables**.
3. Refresh Tables.
4. You should see `categories` and `products`.
5. Right-click a table → **View/Edit Data → All Rows**.

You can also run:

```sql
SELECT * FROM public.categories;
SELECT * FROM public.products;
```
