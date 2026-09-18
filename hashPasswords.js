const mysql = require('mysql2');
const bcrypt = require('bcrypt');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '1707',
    database: 'DBMS_Project'
});

db.connect((err) => {
    if (err) throw err;
    console.log('Connected to database.');

    db.query('SELECT Student_ID, password FROM STUDENTS', async (err, results) => {
        if (err) throw err;

        for (const students of results) {
            try {
                const hashedPassword = await bcrypt.hash(students.password, 10);

                db.query(
                    'UPDATE students SET password = ? WHERE Student_ID = ?',
                    [hashedPassword, students.Student_ID],
                    (err) => {
                        if (err) {
                            console.error('❌ Error updating:', students.Student_ID, err);
                        } else {
                            console.log('✅ Updated password for:', students.Student_ID);
                        }
                    }
                );
            } catch (err) {
                console.error('❌ Error hashing password for:', students.Student_ID, err);
            }
        }
    });
});
