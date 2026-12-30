# 🛒 Tawfeer-Shop

Tawfeer-Shop is an online supermarket website. Customers browse grocery products, create an account, build a shopping list, and send their order to the shop on WhatsApp.

It is a full-stack web application:

- **Frontend:** React (in `tawfeer-shop/`)
- **Backend:** Node.js + Express REST API (in `server/`)
- **Database:** MySQL

---

## Table of Contents

1. [Features](#features)
2. [Technologies](#technologies)
3. [Project Structure](#project-structure)
4. [Database](#database)
5. [API Endpoints](#api-endpoints)
6. [Getting Started](#getting-started)
7. [How It Works](#how-it-works)
8. [Security](#security)
9. [Known Limitations](#known-limitations)

---

## Features

### Products
- 24 supermarket products in 7 categories: Fruits & Vegetables, Dairy, Bakery, Beverages, Pantry, Meat & Poultry, Snacks.
- Products are loaded from the MySQL database.
- Search products by name.
- Category buttons jump straight to a category.

### Accounts
- **Sign Up** with name, email, phone, address and password. The form is checked before sending (valid email, password of at least 6 characters, passwords must match).
- **Login** with email and password.
- **Remember me:** stay logged in after closing the browser.
- When logged in, the header shows "Hi, *name*" and a **Logout** button.

### My List (shopping list)
- Only logged-in customers can add products. Guests are sent to the login page.
- Increase or decrease quantities, or remove products.
- Shows the total number of items and the total price.
- The list is saved in the database, so it is still there after logging in on another device.
- **Cancel List** removes all products.

### Ordering on WhatsApp
- When the customer presses **Buy** and confirms:
  1. The server saves the order in the database (prices are taken from the database, not the browser).
  2. The shopping list is emptied.
  3. WhatsApp opens with the full order written to the shop's number, including customer details, items, quantities, prices and total.
  4. The customer presses **Send** in WhatsApp.

Example message:

```
🛒 New Order #12 - Tawfeer-Shop

Customer: Ahmad Khalil
Phone: 71 123 456
Address: Beirut, Hamra

• Fresh Apples × 2 = $5.00
• Fresh Milk × 1 = $2.20

Total: $7.20
```

### Other pages
- **Home:** welcome section and categories.
- **About:** information about the shop.

---

## Technologies

| Part | Technology |
|---|---|
| Frontend | React 19, React Router 6, Axios, CSS |
| Backend | Node.js, Express 5 |
| Database | MySQL (with the `mysql2` driver) |
| Password security | bcryptjs (passwords are hashed) |
| Settings | dotenv (private settings in a `.env` file) |
| Other | CORS |

---

## Project Structure

```
TawfeerMarket/
├── package.json            # Scripts to build the site and start the server together
├── tawfeer-shop/           # FRONTEND (React)
│   ├── public/
│   │   └── images/         # Product and background images
│   └── src/
│       ├── api.js          # Address of the backend API
│       ├── App.js          # Pages and routes
│       ├── components/     # Header, Footer, ProductCard, CartCard, SearchBar,
│       │                   # ConfirmModal, Toast
│       ├── context/
│       │   ├── AuthContext.js   # Logged-in user (login / logout)
│       │   ├── CartContext.js   # My List (talks to the backend)
│       │   └── ToastContext.js  # Pop-up messages
│       ├── pages/          # Home, Products, MyList, About, Login, SignUp
│       └── styles/         # One CSS file per page / component
│
└── server/                 # BACKEND (Express + MySQL)
    ├── server.js           # All API routes; also serves the built React site
    ├── config.js           # MySQL connection (reads settings from .env)
    ├── setup-db.js         # Creates the tables automatically on an empty database
    ├── database.sql        # Database tables + the 24 products
    ├── .env.example        # Template for your private settings
    └── .env                # Your private settings (NOT on GitHub)
```

---

## Database

Database name: `tawfeer_shop`. It has 5 tables:

| Table | Stores | Main columns |
|---|---|---|
| `products` | The products for sale | id, name, category, price, image, description |
| `users` | Customer accounts | id, name, email (unique), phone, address, password (hashed) |
| `cart_items` | Each customer's My List | user_id, product_id, quantity |
| `orders` | Orders placed with Buy | id, user_id, total, created_at |
| `order_items` | The products in each order | order_id, product_id, product_name, price, quantity |

Relationships:
- A **user** has many **cart items** and many **orders**.
- An **order** has many **order items**.
- Product name and price are copied into `order_items`, so old orders stay correct even if a product changes later.

---

## API Endpoints

The server runs on `http://localhost:5000`. All routes start with `/api`.

### Products
| Method | Route | Description |
|---|---|---|
| GET | `/api/products` | Get all products |
| GET | `/api/products/:id` | Get one product |
| POST | `/api/products` | Add a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

### Accounts
| Method | Route | Body | Description |
|---|---|---|---|
| POST | `/api/signup` | `{ name, email, phone, address, password }` | Create an account |
| POST | `/api/login` | `{ email, password }` | Log in |

### My List
| Method | Route | Body | Description |
|---|---|---|---|
| GET | `/api/cart/:userId` | | Get the user's list |
| POST | `/api/cart/:userId` | `{ productId, quantity }` | Add a product (adds to quantity if already there) |
| PUT | `/api/cart/:userId/:productId` | `{ quantity }` | Change a quantity |
| DELETE | `/api/cart/:userId/:productId` | | Remove one product |
| DELETE | `/api/cart/:userId` | | Clear the whole list |

### Orders
| Method | Route | Description |
|---|---|---|
| POST | `/api/orders/:userId` | Save the list as an order, empty the list, and return the WhatsApp link |

Common responses: `200` OK, `201` created, `400` missing or invalid data, `401` wrong email or password, `404` not found, `409` email already registered, `500` server error.

---

## Getting Started

### Requirements
- [Node.js](https://nodejs.org/) (version 20 or newer)
- MySQL (for example with [XAMPP](https://www.apachefriends.org/))

### 1. Download the project
```bash
git clone https://github.com/AliMustapha05/Tawfeer-Shop.git
cd Tawfeer-Shop
```

### 2. Create the database
1. Start **MySQL** (in XAMPP, click **Start** next to MySQL).
2. Open **phpMyAdmin** at http://localhost/phpmyadmin.
3. Click the **SQL** tab, paste everything from `server/database.sql`, and click **Go**.

This creates the `tawfeer_shop` database, the 5 tables and the 24 products.

### 3. Set up the backend
```bash
cd server
npm install
```

Copy `server/.env.example` to a new file called `server/.env` and fill in your values:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=tawfeer_shop
DB_PORT=3306

SHOP_WHATSAPP_NUMBER=+961 71 123 456
CLIENT_URL=http://localhost:3000
```

Start the server:
```bash
npm start
```
You should see `Server running on port 5000` and `Connected to MySQL database!`.

### 4. Set up the frontend
Open a **second terminal**:
```bash
cd tawfeer-shop
npm install
npm start
```
The website opens at **http://localhost:3000**.

### Run everything from one server (optional)
From the main folder, build the site once, then start the server. The site and the API both run at http://localhost:5000:
```bash
npm run build
npm start
```

---

## How It Works

```
 Browser (React)  ──axios──►  Express API (server.js)  ──mysql2──►  MySQL database
       ▲                              │
       └──────── JSON responses ──────┘
```

1. **React** shows the pages. When it needs data (products, login, My List, orders) it sends a request with **axios** to the backend.
2. **Express** receives the request, checks the data, and runs SQL queries on **MySQL**.
3. The server sends back **JSON**, and React updates the page.
4. The logged-in user is kept in `AuthContext` (in browser storage). My List is kept in `CartContext` and saved to the database on every change.
5. When **Buy** is pressed, the server builds the order message and returns a `wa.me` link, which opens WhatsApp.

---

## Security

- Passwords are **hashed with bcrypt**. They are never stored or sent back as plain text.
- All SQL queries use **placeholders (`?`)** to protect against SQL injection.
- Login gives the same message for a wrong email or a wrong password, so nobody can find out which emails are registered.
- Order prices are read from the **database**, not from the browser, so they can't be changed by the customer.
- Private settings (database password, phone number) are in `server/.env`, which is **not uploaded to GitHub**.

---

## Known Limitations

- **No login tokens:** the server trusts the user id it receives. Adding JWT tokens would protect the My List and order routes.
- **No admin page:** products can only be managed through the API, not from the website.
- **No online payment:** orders are sent on WhatsApp, and payment is handled by the shop.
- The customer must press **Send** in WhatsApp for the shop to receive the message (the order is saved in the database either way).

---

## Author

**Ali Mustapha** — [GitHub](https://github.com/AliMustapha05)
