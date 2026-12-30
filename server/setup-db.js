import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";
import { dbSettings } from "./config.js";

// Creates the tables and the 24 products from database.sql, but only
// when the database is still empty (e.g. the first deploy on Railway).
// It never touches a database that already has a products table.
export async function setupDatabaseIfEmpty() {
    let conn;

    try {
        // connectionLimit is a pool-only setting
        const { connectionLimit, ...settings } = dbSettings;

        conn = await mysql.createConnection({
            ...settings,
            multipleStatements: true
        });

        const [tables] = await conn.query("SHOW TABLES LIKE 'products'");

        if (tables.length > 0) {
            return;
        }

        console.log("Empty database: creating tables from database.sql...");

        const folder = path.dirname(fileURLToPath(import.meta.url));

        // Run the file in the database we are connected to
        // (hosting sites pick its name, so skip CREATE DATABASE / USE)
        const sql = fs
            .readFileSync(path.join(folder, "database.sql"), "utf8")
            .split(/\r?\n/)
            .filter((line) => !/^\s*(CREATE DATABASE|USE)\b/i.test(line))
            .join("\n");

        await conn.query(sql);

        console.log("Database is ready!");
    } catch (err) {
        console.log("Database setup failed:", err.message);
    } finally {
        if (conn) {
            await conn.end();
        }
    }
}
