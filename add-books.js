const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'smart_library'
});

connection.connect((err) => {
    if (err) {
        console.error('Connection failed:', err.message);
        process.exit(1);
    }
    
    const sql = `INSERT INTO books (title, author, category, status) VALUES ?`;
    const values = [
        ['Design Patterns', 'Erich Gamma', 'Software Engineering', 'Available'],
        ['Artificial Intelligence: A Modern Approach', 'Stuart Russell', 'Computer Science', 'Available'],
        ['Computer Networking', 'James F. Kurose', 'Networking', 'Available'],
        ['Operating System Concepts', 'Abraham Silberschatz', 'Computer Science', 'Available'],
        ['Database System Concepts', 'Abraham Silberschatz', 'Database', 'Available'],
        ['The C Programming Language', 'Brian W. Kernighan', 'Programming', 'Available'],
        ['Grokking Algorithms', 'Aditya Bhargava', 'Computer Science', 'Available'],
        ['Head First Java', 'Kathy Sierra', 'Programming', 'Available'],
        ['Cracking the Coding Interview', 'Gayle Laakmann McDowell', 'Programming', 'Available'],
        ['Data Structures and Algorithms in C++', 'Adam Drozdek', 'Computer Science', 'Available']
    ];
    
    connection.query(sql, [values], (err, results) => {
        if (err) {
            console.error('Error inserting books:', err.message);
            process.exit(1);
        }
        console.log('Successfully added ' + results.affectedRows + ' cool new books!');
        process.exit(0);
    });
});
