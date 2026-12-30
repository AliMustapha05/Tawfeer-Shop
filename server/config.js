import "dotenv/config"; // loads the private settings from .env
import mysql from "mysql2";

const db = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "tawfeer_shop",
    port: Number(process.env.DB_PORT) || 3306,
    decimalNumbers: true // return prices as numbers, not strings
});

db.connect((err) => {
    if (err) {
        console.log("Database connection failed:", err);
        return;
    }

    console.log("Connected to MySQL database!");
});

export default db;

// The shop's WhatsApp number is set in .env (SHOP_WHATSAPP_NUMBER).
// Orders from the Buy button are sent to this number.
export const SHOP_WHATSAPP_NUMBER = process.env.SHOP_WHATSAPP_NUMBER || "";
