const mysql = require('mysql');
const util = require('util');

const pool = mysql.createPool({
    connectionLimit: 10,
    host: 'localhost',
    user: 'root',
    password: '',         
    database: 'nodejs',   
    port: 3308    // port: 3308 si usas XAMPP con MySQL en ese puerto
});

pool.query = util.promisify(pool.query);
module.exports = pool;