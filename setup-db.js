const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    multipleStatements: true
});

connection.connect((err) => {
    if (err) {
        console.error('Failed to connect to MySQL:', err.message);
        process.exit(1);
    }
    console.log('Connected to MySQL server.');

    const sqlScript = fs.readFileSync(path.join(__dirname, 'database.sql'), 'utf8');

    connection.query(sqlScript, (err, results) => {
        if (err) {
            console.error('Error executing database.sql:', err.message);
            process.exit(1);
        }
        console.log('Database and tables created successfully!');
        process.exit(0);
    });
});
