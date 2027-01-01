import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import path from "path";
import { fileURLToPath } from "url";
import db, { SHOP_WHATSAPP_NUMBER } from "./config.js";
import { setupDatabaseIfEmpty } from "./setup-db.js";

const app = express();

// Middleware
// Only the website itself may call this API once deployed.
// CLIENT_URL is set on the hosting site (e.g. the Vercel address).
// Several addresses can be separated by commas. On your computer,
// without CLIENT_URL, any address is allowed.
const allowedOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map((url) => url.trim().replace(/\/+$/, ""))
    .filter(Boolean);

app.use(cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : "*"
}));
app.use(express.json());

// Test API
app.get("/api", (req, res) => {
    res.send("Tawfeer-Shop API is running!");
});

// GET API: Get all products
app.get("/api/products", (req, res) => {

    const q = `
        SELECT id, name, category, price, image, description
        FROM products
    `;

    db.query(q, (err, data) => {

        if (err) {
            console.log("Error retrieving products:", err);

            return res.status(500).json({
                message: "Error retrieving products"
            });
        }

        return res.json(data);
    });
});

// GET API: Get one product by ID
app.get("/api/products/:id", (req, res) => {

    const productId = req.params.id;

    const q = `
        SELECT id, name, category, price, image, description
        FROM products
        WHERE id = ?
    `;

    db.query(q, [productId], (err, data) => {

        if (err) {
            console.log("Error retrieving product:", err);

            return res.status(500).json({
                message: "Error retrieving product"
            });
        }

        if (data.length === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        return res.json(data[0]);
    });
});

// POST API: Add a new product
app.post("/api/products", (req, res) => {

    const {
        name,
        category,
        price,
        image,
        description
    } = req.body;

    // Validate required fields
    if (!name || !category || price === undefined || price === "") {
        return res.status(400).json({
            message: "Please fill in all required fields"
        });
    }

    const q = `
        INSERT INTO products
        (name, category, price, image, description)
        VALUES (?, ?, ?, ?, ?)
    `;

    const values = [
        name,
        category,
        price,
        image || null,
        description || null
    ];

    db.query(q, values, (err, result) => {

        if (err) {
            console.log("Insert error:", err);

            return res.status(500).json({
                message: "Error adding product"
            });
        }

        return res.status(201).json({
            message: "Product added successfully!",
            productId: result.insertId
        });
    });
});

// PUT API: Update product information
app.put("/api/products/:id", (req, res) => {

    const productId = req.params.id;

    const { name, category, price, image, description } = req.body;

    if (!name || !category || price === undefined || price === "") {
        return res.status(400).json({
            message: "Please fill in all required fields"
        });
    }

    const q = `
        UPDATE products
        SET name = ?, category = ?, price = ?, image = ?, description = ?
        WHERE id = ?
    `;

    const values = [
        name,
        category,
        price,
        image || null,
        description || null,
        productId
    ];

    db.query(q, values, (err, result) => {

        if (err) {
            console.log("Update error:", err);

            return res.status(500).json({
                message: "Error updating product"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        return res.json({
            message: "Product updated successfully!"
        });
    });
});

// DELETE API: Delete a product by ID
app.delete("/api/products/:id", (req, res) => {

    const productId = req.params.id;

    const q = `
        DELETE FROM products
        WHERE id = ?
    `;

    db.query(q, [productId], (err, result) => {

        if (err) {
            console.log("Delete error:", err);

            return res.status(500).json({
                message: "Error deleting product"
            });
        }

        // Check if product exists
        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        return res.json({
            message: "Product deleted successfully!"
        });
    });
});

// POST API: Sign up (create a new user)
app.post("/api/signup", async (req, res) => {

    const {
        name,
        email,
        phone,
        address,
        password
    } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !address || !password) {
        return res.status(400).json({
            message: "Please fill in all fields"
        });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        return res.status(400).json({
            message: "Please enter a valid email address"
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            message: "Password must contain at least 6 characters"
        });
    }

    try {
        // Never store the plain password: save a hash instead
        const hashedPassword = await bcrypt.hash(password, 10);

        const q = `
            INSERT INTO users
            (name, email, phone, address, password)
            VALUES (?, ?, ?, ?, ?)
        `;

        const values = [
            name.trim(),
            email.trim().toLowerCase(),
            phone.trim(),
            address.trim(),
            hashedPassword
        ];

        db.query(q, values, (err, result) => {

            if (err) {
                // Email column is UNIQUE
                if (err.code === "ER_DUP_ENTRY") {
                    return res.status(409).json({
                        message: "An account with this email already exists"
                    });
                }

                console.log("Signup error:", err);

                return res.status(500).json({
                    message: "Error creating account"
                });
            }

            return res.status(201).json({
                message: "Account created successfully!",
                user: {
                    id: result.insertId,
                    name: values[0],
                    email: values[1],
                    phone: values[2],
                    address: values[3]
                }
            });
        });
    } catch (err) {
        console.log("Signup error:", err);

        return res.status(500).json({
            message: "Error creating account"
        });
    }
});

// POST API: Login
app.post("/api/login", (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Please fill in all fields"
        });
    }

    const q = `
        SELECT id, name, email, phone, address, password
        FROM users
        WHERE email = ?
    `;

    db.query(q, [email.trim().toLowerCase()], async (err, data) => {

        if (err) {
            console.log("Login error:", err);

            return res.status(500).json({
                message: "Error logging in"
            });
        }

        // Same message for wrong email or wrong password,
        // so attackers can't tell which emails are registered
        if (data.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const user = data[0];

        const passwordMatches = await bcrypt.compare(password, user.password);

        if (!passwordMatches) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Send the user back without the password hash
        const { password: _, ...userWithoutPassword } = user;

        return res.json({
            message: "Login successful!",
            user: userWithoutPassword
        });
    });
});

// ---------------- My List (cart) ----------------

// GET API: Get a user's list (with product details)
app.get("/api/cart/:userId", (req, res) => {

    const userId = req.params.userId;

    const q = `
        SELECT p.id, p.name, p.category, p.price, p.image,
               p.description, c.quantity
        FROM cart_items c
        JOIN products p ON p.id = c.product_id
        WHERE c.user_id = ?
        ORDER BY p.id
    `;

    db.query(q, [userId], (err, data) => {

        if (err) {
            console.log("Error retrieving cart:", err);

            return res.status(500).json({
                message: "Error retrieving your list"
            });
        }

        return res.json(data);
    });
});

// POST API: Add a product to a user's list
// If it is already there, its quantity goes up instead
app.post("/api/cart/:userId", (req, res) => {

    const userId = req.params.userId;

    const { productId } = req.body;
    const quantity = Number(req.body.quantity) || 1;

    if (!productId || quantity < 1) {
        return res.status(400).json({
            message: "Please send a product and a valid quantity"
        });
    }

    const q = `
        INSERT INTO cart_items (user_id, product_id, quantity)
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)
    `;

    db.query(q, [userId, productId, quantity], (err) => {

        if (err) {
            // Foreign key failed: user or product does not exist
            if (err.code === "ER_NO_REFERENCED_ROW_2") {
                return res.status(404).json({
                    message: "User or product not found"
                });
            }

            console.log("Add to cart error:", err);

            return res.status(500).json({
                message: "Error adding product to your list"
            });
        }

        return res.status(201).json({
            message: "Product added to your list!"
        });
    });
});

// PUT API: Change the quantity of a product in a user's list
app.put("/api/cart/:userId/:productId", (req, res) => {

    const { userId, productId } = req.params;

    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
            message: "Quantity must be at least 1"
        });
    }

    const q = `
        UPDATE cart_items
        SET quantity = ?
        WHERE user_id = ? AND product_id = ?
    `;

    db.query(q, [quantity, userId, productId], (err, result) => {

        if (err) {
            console.log("Update cart error:", err);

            return res.status(500).json({
                message: "Error updating quantity"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Product is not in your list"
            });
        }

        return res.json({
            message: "Quantity updated successfully!"
        });
    });
});

// DELETE API: Remove one product from a user's list
app.delete("/api/cart/:userId/:productId", (req, res) => {

    const { userId, productId } = req.params;

    const q = `
        DELETE FROM cart_items
        WHERE user_id = ? AND product_id = ?
    `;

    db.query(q, [userId, productId], (err, result) => {

        if (err) {
            console.log("Remove from cart error:", err);

            return res.status(500).json({
                message: "Error removing product"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Product is not in your list"
            });
        }

        return res.json({
            message: "Product removed from your list!"
        });
    });
});

// DELETE API: Clear a user's whole list
app.delete("/api/cart/:userId", (req, res) => {

    const userId = req.params.userId;

    const q = `
        DELETE FROM cart_items
        WHERE user_id = ?
    `;

    db.query(q, [userId], (err) => {

        if (err) {
            console.log("Clear cart error:", err);

            return res.status(500).json({
                message: "Error clearing your list"
            });
        }

        return res.json({
            message: "Your list has been cleared!"
        });
    });
});

// ---------------- Orders ----------------

// POST API: Place an order from the user's list
// Saves the order, clears the list, and returns a WhatsApp link
// with the full order written to the shop's number.
app.post("/api/orders/:userId", async (req, res) => {

    const userId = req.params.userId;

    // wa.me links need digits only (no +, spaces or dashes)
    const shopNumber = SHOP_WHATSAPP_NUMBER.replace(/\D/g, "");

    if (!shopNumber) {
        return res.status(500).json({
            message: "The shop's WhatsApp number is not set yet"
        });
    }

    // Promise version of the connection, so we can use await
    const dbp = db.promise();

    try {
        const [users] = await dbp.query(
            "SELECT name, phone, address FROM users WHERE id = ?",
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Prices come from the database, not from the browser
        const [items] = await dbp.query(
            `
            SELECT p.id, p.name, p.price, c.quantity
            FROM cart_items c
            JOIN products p ON p.id = c.product_id
            WHERE c.user_id = ?
            ORDER BY p.id
            `,
            [userId]
        );

        if (items.length === 0) {
            return res.status(400).json({
                message: "Your shopping list is empty!"
            });
        }

        const total = items.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        // Transaction: either everything is saved, or nothing is
        // (all steps must use the same connection from the pool)
        const conn = await dbp.getConnection();

        let orderId;

        try {
            await conn.beginTransaction();

            const [orderResult] = await conn.query(
                "INSERT INTO orders (user_id, total) VALUES (?, ?)",
                [userId, total.toFixed(2)]
            );

            orderId = orderResult.insertId;

            const orderItems = items.map((item) => [
                orderId,
                item.id,
                item.name,
                item.price,
                item.quantity
            ]);

            await conn.query(
                `
                INSERT INTO order_items
                (order_id, product_id, product_name, price, quantity)
                VALUES ?
                `,
                [orderItems]
            );

            await conn.query(
                "DELETE FROM cart_items WHERE user_id = ?",
                [userId]
            );

            await conn.commit();
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }

        // Build the WhatsApp message
        const customer = users[0];

        const lines = items.map((item) =>
            `• ${item.name} × ${item.quantity} = $${(item.price * item.quantity).toFixed(2)}`
        );

        const message = [
            `🛒 New Order #${orderId} - Tawfeer-Shop`,
            "",
            `Customer: ${customer.name}`,
            `Phone: ${customer.phone}`,
            `Address: ${customer.address}`,
            "",
            ...lines,
            "",
            `Total: $${total.toFixed(2)}`
        ].join("\n");

        const whatsappUrl =
            `https://wa.me/${shopNumber}?text=${encodeURIComponent(message)}`;

        return res.status(201).json({
            message: "Order placed successfully!",
            orderId,
            total,
            whatsappUrl
        });
    } catch (err) {
        console.log("Order error:", err);

        return res.status(500).json({
            message: "Error placing your order"
        });
    }
});

// Start server
// ---------------- Website ----------------

// When deployed, this server also shows the React site
// (the built files in tawfeer-shop/build).
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const buildFolder = path.join(__dirname, "..", "tawfeer-shop", "build");

app.use(express.static(buildFolder));

// Any other page (e.g. /products, /my-list) gets the React app,
// and React Router shows the right page
app.get("/{*page}", (req, res, next) => {
    if (req.path.startsWith("/api")) {
        return next();
    }

    res.sendFile(path.join(buildFolder, "index.html"), (err) => {
        if (err) {
            res.status(404).send("Website not built. Run npm run build in tawfeer-shop.");
        }
    });
});

// Hosting sites choose the port and pass it in PORT
const PORT = process.env.PORT || 5000;

await setupDatabaseIfEmpty();

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
