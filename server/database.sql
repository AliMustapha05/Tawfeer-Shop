-- Tawfeer-Shop database
-- Run this in phpMyAdmin (SQL tab) or the MySQL command line.

CREATE DATABASE IF NOT EXISTS tawfeer_shop;
USE tawfeer_shop;

-- Allow re-running this file: products is referenced by cart_items
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS products;

CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    image VARCHAR(255),
    description VARCHAR(255)
);

INSERT INTO products (id, name, category, price, image, description) VALUES
(1, 'Fresh Apples', 'Fruits & Vegetables', 2.50, '/images/products/apples.jpeg', 'Fresh and delicious red apples.'),
(2, 'Bananas', 'Fruits & Vegetables', 1.80, '/images/products/bananas.jpeg', 'Naturally sweet and fresh bananas.'),
(3, 'Tomatoes', 'Fruits & Vegetables', 1.50, '/images/products/tomatoes.jpeg', 'Fresh, ripe tomatoes.'),
(4, 'Potatoes', 'Fruits & Vegetables', 1.20, '/images/products/potatoes.jpeg', 'Quality potatoes for everyday cooking.'),
(5, 'Cucumbers', 'Fruits & Vegetables', 1.30, '/images/products/cucumbers.jpeg', 'Crisp and refreshing cucumbers.'),
(6, 'Fresh Milk', 'Dairy', 2.20, '/images/products/milk.jpeg', 'Fresh whole milk, 1 liter.'),
(7, 'Cheddar Cheese', 'Dairy', 3.50, '/images/products/cheese.jpeg', 'Rich and creamy cheddar cheese.'),
(8, 'Natural Yogurt', 'Dairy', 1.50, '/images/products/yogurt.jpeg', 'Smooth and delicious natural yogurt.'),
(9, 'Butter', 'Dairy', 2.80, '/images/products/butter.jpeg', 'Creamy butter for cooking and baking.'),
(10, 'Fresh Bread', 'Bakery', 1.00, '/images/products/bread.jpeg', 'Freshly baked bread.'),
(11, 'Croissants', 'Bakery', 2.50, '/images/products/croissants.jpeg', 'Soft and buttery croissants.'),
(12, 'Chocolate Cake', 'Bakery', 5.00, '/images/products/cake.jpeg', 'Delicious chocolate cake.'),
(13, 'Orange Juice', 'Beverages', 2.00, '/images/products/orange-juice.jpeg', 'Refreshing orange juice, 1 liter.'),
(14, 'Mineral Water', 'Beverages', 0.75, '/images/products/water.jpeg', 'Pure mineral water.'),
(15, 'Cola', 'Beverages', 1.25, '/images/products/cola.jpeg', 'Refreshing carbonated soft drink.'),
(16, 'Coffee', 'Beverages', 4.50, '/images/products/coffee.jpeg', 'Rich and aromatic coffee.'),
(17, 'White Rice', 'Pantry', 3.00, '/images/products/rice.jpeg', 'Premium white rice, 1 kg.'),
(18, 'Pasta', 'Pantry', 1.50, '/images/products/pasta.jpeg', 'Quality pasta for delicious meals.'),
(19, 'Olive Oil', 'Pantry', 6.50, '/images/products/olive-oil.jpeg', 'Pure olive oil for everyday cooking.'),
(20, 'Sugar', 'Pantry', 1.75, '/images/products/sugar.jpeg', 'Fine white sugar, 1 kg.'),
(21, 'Chicken Breast', 'Meat & Poultry', 5.50, '/images/products/chicken.jpeg', 'Fresh boneless chicken breast.'),
(22, 'Beef', 'Meat & Poultry', 9.00, '/images/products/beef.jpeg', 'Quality fresh beef.'),
(23, 'Potato Chips', 'Snacks', 1.50, '/images/products/chips.jpeg', 'Crispy salted potato chips.'),
(24, 'Chocolate Bar', 'Snacks', 1.25, '/images/products/chocolate.jpeg', 'Delicious milk chocolate.');

SET FOREIGN_KEY_CHECKS = 1;

-- Users table (for signup / login)
-- IF NOT EXISTS keeps existing accounts when you re-run this file.
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(30) NOT NULL,
    address VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Cart items table (each user's "My List")
-- One row per user + product; deleting a user or product removes its rows.
CREATE TABLE IF NOT EXISTS cart_items (
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    PRIMARY KEY (user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Orders: one row per order placed with the Buy button
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- The products in each order. Name and price are copied here so old
-- orders stay correct even if a product is changed or deleted later.
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT,
    product_name VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    quantity INT NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);
