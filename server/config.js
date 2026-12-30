import "dotenv/config"; // loads the private settings from .env
import mysql from "mysql2";

// Hosted MySQL databases usually require an encrypted (SSL) connection.
// Set DB_SSL=true on the hosting site; DB_SSL_CA is the provider's
// CA certificate (optional, but recommended when they give you one).
let ssl;

if (process.env.DB_SSL === "true") {
    ssl = process.env.DB_SSL_CA
        ? { ca: process.env.DB_SSL_CA.replace(/\\n/g, "\n") }
        : { rejectUnauthorized: false };
}

// A pool keeps several connections open and replaces any that drop,
// which a single connection does not do on a live server.
export const dbSettings = {
    // DB_* come from .env; MYSQL* are set automatically by Railway
    host: process.env.DB_HOST || process.env.MYSQLHOST || "localhost",
    user: process.env.DB_USER || process.env.MYSQLUSER || "root",
    password: process.env.DB_PASSWORD || process.env.MYSQLPASSWORD || "",
    database: process.env.DB_NAME || process.env.MYSQLDATABASE || "tawfeer_shop",
    port: Number(process.env.DB_PORT || process.env.MYSQLPORT) || 3306,
    ssl,
    connectionLimit: 5,
    decimalNumbers: true // return prices as numbers, not strings
};

const db = mysql.createPool(dbSettings);

// Check the connection once when the server starts
db.getConnection((err, connection) => {
    if (err) {
        console.log("Database connection failed:", err.message);
        return;
    }

    console.log("Connected to MySQL database!");
    connection.release();
});

export default db;

// The shop's WhatsApp number is set in .env (SHOP_WHATSAPP_NUMBER).
// Orders from the Buy button are sent to this number.
export const SHOP_WHATSAPP_NUMBER = process.env.SHOP_WHATSAPP_NUMBER || "";
