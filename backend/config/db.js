
const mysql = require("mysql2/promise");
require("dotenv").config();

const db = mysql.createPool({
    host: process.env.DB_HOST ,
    user: process.env.DB_USER ,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME ,
    port: Number(process.env.DB_PORT),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});


db.getConnection()
    .then(connection => {
        console.log("MySQL Database Connected Successfully!");
        connection.release();
    })
    .catch(error => {
        console.error("Database Connection Failed:", error.message);
    });

module.exports = db;
