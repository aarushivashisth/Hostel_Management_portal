const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bodyParser = require("body-parser");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
require("dotenv").config();

const app = express();

app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));

const path = require('path');
app.use(express.static(path.join(__dirname, 'public'))); // If your HTML is in public folder
app.use(express.static(__dirname));
app.use(bodyParser.json());

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "1707",
    database: "DBMS_Project"
});

db.connect((err) => {
    if (err) {
        console.error("❌ Database connection failed:", err.message);
        process.exit(1); 
    }
    console.log("✅ Connected to MySQL Database");
    
    db.query("SELECT 1 + 1 AS solution", (err, results) => {
        if (err) console.error("❌ DB test query failed:", err);
        else console.log("✅ DB test query passed:", results[0].solution === 2);
    });
});


app.get("/", (req, res) => {
    res.send("🏠 Hostel Management Backend is Running!");
});


app.use((req, res, next) => {
    console.log(`${req.method} ${req.url} at ${new Date().toISOString()}`);
    next();
});


app.get("/test-bcrypt", async (req, res) => {
    try {
        const plainPassword = "hostel123";
        const hashedPassword = "$2b$10$OaBaDoJhnuxuQW2daNlx9.Fx8VGsOjoO42zfb99rvwN1FgT3Tv/pu";
        
        const match = await bcrypt.compare(plainPassword, hashedPassword);
        res.json({
            success: true,
            message: `Password match: ${match}`,
            details: {
                plainPassword,
                hashedPassword,
                match
            }
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: "Bcrypt test failed",
            error: err.message
        });
    }
});

app.post('/student-register', async (req, res) => {
    const { Student_ID, Name, Email, password, Course, Year } = req.body;

    if (!Student_ID || !Name || !Email || !password) {
        return res.status(400).json({
            success: false,
            message: "All required fields must be provided"
        });
    }

    try {
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert into DB
        const query = `
            INSERT INTO Students 
            (Student_ID, Name, Email, Password, Course, Year)
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        db.query(query, [Student_ID, Name, Email, hashedPassword, Course, Year], (err, result) => {
            if (err) {
                console.error("Error creating student:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to register student",
                    error: err.message
                });
            }

            res.status(201).json({
                success: true,
                message: "Student registered successfully"
            });
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error",
            error: error.message
        });
    }
});

app.post("/test-login", (req, res) => {
    const { Student_ID } = req.body;
    
    if (!Student_ID) {
        return res.status(400).json({ message: "Student ID is required" });
    }

    const student = {
        Student_ID,
        Name: "Test User",
        Email: "test@example.com",
        Role: "student"
    };

    const token = jwt.sign(
        { Student_ID: student.Student_ID, Role: student.Role },
        "secret_key",
        { expiresIn: "1h" }
    );

    res.json({
        message: "TEST login successful",
        token,
        student
    });
});


const verifyToken = (req, res, next) => {
    const authHeader = req.header("Authorization");
    if (!authHeader) {
        console.log("❌ No Authorization header");
    
        req.student = { Student_ID: "unknown", Role: "guest" };
        return next();
    }
    
    const token = authHeader.split(" ")[1];
    if (!token) {
        console.log("❌ No token in Authorization header");
     
        req.student = { Student_ID: "unknown", Role: "guest" };
        return next();
    }

    jwt.verify(token, "secret_key", (err, decoded) => {
        if (err) {
            console.log("❌ Invalid token:", err.message);
           
            req.student = { Student_ID: "unknown", Role: "guest" };
            return next();
        }

        console.log("✅ Token Verified:", decoded);
        req.student = decoded;
        next();
    });
};


app.post('/student-login', async (req, res) => {
    const { Student_ID, password } = req.body;

  
    if (!Student_ID || !password) {
        return res.status(400).json({ 
            success: false,
            message: 'Student ID and password are required' 
        });
    }

    try {
     
        db.query('SELECT * FROM Students WHERE Student_ID = ?', [Student_ID], async (err, results) => {
            if (err) {
                console.error("Database error:", err);
                return res.status(500).json({ 
                    success: false,
                    message: 'Database error',
                    error: err.message 
                });
            }

            if (results.length === 0) {
                return res.status(401).json({ 
                    success: false,
                    message: 'Invalid credentials' 
                });
            }

            const student = results[0];
            
           
            console.log(`Comparing password for student ${Student_ID}`);
            console.log(`Input password: ${password}`);
            console.log(`Stored hash: ${student.Password}`);
            
           
            const passwordMatch = await bcrypt.compare(password, student.Password);
            console.log(`Password match result: ${passwordMatch}`);
            
            if (!passwordMatch) {
                return res.status(401).json({ 
                    success: false,
                    message: 'Invalid credentials' 
                });
            }

          
            const token = jwt.sign(
                { 
                    Student_ID: student.Student_ID,
                    Role: "student"
                },
                "secret_key",
                { expiresIn: "1h" }
            );

          
            res.status(200).json({
                success: true,
                message: "Login successful",
                token,
                student: {
                    Student_ID: student.Student_ID,
                    Name: student.Name,
                    Email: student.Email,
                    Role: "student"
                }
            });
        });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ 
            success: false,
            message: 'Server error during login',
            error: err.message 
        });
    }
});




app.post('/warden-login', async (req, res) => {
    const { Warden_ID, password } = req.body;

   
    if (!Warden_ID || !password) {
        return res.status(400).json({ 
            success: false,
            message: 'Warden ID and password are required' 
        });
    }

    try {
        // 1. Find warden by ID
        db.query('SELECT * FROM Warden_Admin WHERE Warden_ID = ?', [Warden_ID], async (err, results) => {
            if (err) {
                console.error("Database error:", err);
                return res.status(500).json({ 
                    success: false,
                    message: 'Database error',
                    error: err.message 
                });
            }

            if (results.length === 0) {
                return res.status(401).json({ 
                    success: false,
                    message: 'Invalid credentials' // Generic message for security
                });
            }

            const warden = results[0];
            
            // Debug logging
            console.log(`Comparing password for warden ${Warden_ID}`);
            console.log(`Input password: ${password}`);
            console.log(`Stored hash: ${warden.admin_Password}`);
            
            // 2. Compare password using bcrypt
            const passwordMatch = await bcrypt.compare(password, warden.admin_Password);
            console.log(`Password match result: ${passwordMatch}`);
            
            if (!passwordMatch) {
                return res.status(401).json({ 
                    success: false,
                    message: 'Invalid credentials' // Generic message for security
                });
            }

            // 3. Generate JWT
            const token = jwt.sign(
                { 
                    Warden_ID: warden.Warden_ID,
                    Role: "warden"
                },
                "secret_key",
                { expiresIn: "1h" }
            );

            // 4. Send success response
            res.status(200).json({
                success: true,
                message: "Login successful",
                token,
                warden: {
                    Warden_ID: warden.Warden_ID,
                    Name: warden.Name,
                    Role: "warden"
                }
            });
        });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ 
            success: false,
            message: 'Server error during login',
            error: err.message 

        });
    }
});
// Add this route to your server.js file to create test accounts
app.get("/create-test-accounts", async (req, res) => {
    try {
        // Create a hashed password for testing
        const plainPassword = "hostel123";
        const hashedPassword = await bcrypt.hash(plainPassword, 10);
        
        // Update student password
        db.query(
            "UPDATE Students SET Password = ? WHERE Student_ID = 1",
            [hashedPassword],
            (err, result) => {
                if (err) {
                    console.error("Error updating student password:", err);
                }
                console.log("Updated student password:", result);
            }
        );
        
        // Check if admin_Password column exists in Warden_Admin
        db.query("SHOW COLUMNS FROM Warden_Admin LIKE 'admin_Password'", (err, results) => {
            if (err) {
                console.error("Error checking for admin_Password column:", err);
                return res.status(500).json({ error: err.message });
            }
            
            if (results.length === 0) {
                // Column doesn't exist, add it
                db.query(
                    "ALTER TABLE Warden_Admin ADD COLUMN admin_Password VARCHAR(255)",
                    (err) => {
                        if (err) {
                            console.error("Error adding admin_Password column:", err);
                            return res.status(500).json({ error: err.message });
                        }
                        
                        // Now update warden passwords
                        updateWardenPasswords();
                    }
                );
            } else {
                // Column exists, just update warden passwords
                updateWardenPasswords();
            }
        });
        
        function updateWardenPasswords() {
            // Update all warden passwords
            db.query(
                "UPDATE Warden_Admin SET admin_Password = ?",
                [hashedPassword],
                (err, result) => {
                    if (err) {
                        console.error("Error updating warden passwords:", err);
                        return res.status(500).json({ error: err.message });
                    }
                    console.log("Updated warden passwords:", result);
                    
                    // Return success response
                    res.json({
                        success: true,
                        message: "Test accounts created successfully",
                        details: {
                            plainPassword,
                            hashedPassword,
                            studentId: 1,
                            wardenId: [1, 2]
                        }
                    });
                }
            );
        }
    } catch (err) {
        console.error("Error creating test accounts:", err);
        res.status(500).json({
            success: false,
            message: "Failed to create test accounts",
            error: err.message
        });
    }
});
// Add this route to your server.js file to debug warden login
app.post('/debug-warden-login', async (req, res) => {
    const { Warden_ID, password } = req.body;

    console.log("Debug warden login attempt:", { Warden_ID, password });
    
    if (!Warden_ID || !password) {
        return res.status(400).json({ 
            success: false,
            message: 'Warden ID and password are required' 
        });
    }

    try {
        // Check if the warden exists
        db.query('SELECT * FROM Warden_Admin WHERE Warden_ID = ?', [Warden_ID], async (err, results) => {
            if (err) {
                console.error("Database error:", err);
                return res.status(500).json({ 
                    success: false,
                    message: 'Database error',
                    error: err.message 
                });
            }

            console.log("Warden query results:", results);
            
            if (results.length === 0) {
                return res.status(401).json({ 
                    success: false,
                    message: 'Warden not found' 
                });
            }

            const warden = results[0];
            
            // Check if the admin_Password field exists
            if (!warden.admin_Password) {
                return res.status(500).json({
                    success: false,
                    message: 'Warden password not set in database',
                    solution: 'Visit /create-test-accounts endpoint to set up test accounts'
                });
            }
            
            // Debug info
            console.log("Warden found:", {
                id: warden.Warden_ID,
                name: warden.Name,
                hasPassword: !!warden.admin_Password,
                passwordHash: warden.admin_Password
            });
            
            // Compare password
            const passwordMatch = await bcrypt.compare(password, warden.admin_Password);
            console.log("Password match result:", passwordMatch);
            
            // Return debug info
            res.json({
                success: true,
                debug: true,
                wardenExists: true,
                passwordVerified: passwordMatch,
                warden: {
                    Warden_ID: warden.Warden_ID,
                    Name: warden.Name
                },
                password: {
                    provided: password,
                    hashedInDb: warden.admin_Password
                }
            });
        });
    } catch (err) {
        console.error("Debug login error:", err);
        res.status(500).json({ 
            success: false,
            message: 'Server error during login debugging',
            error: err.message 
        });
    }
});

// Debug endpoint to see what's received
app.post('/debug-login', (req, res) => {
    console.log("Received login attempt with body:", req.body);
    res.json({
        success: true,
        received: req.body,
        dbPassword: "$2b$10$OaBaDoJhnuxuQW2daNlx9.Fx8VGsOjoO42zfb99rvwN1FgT3Tv/pu",
        message: "Check server console for details"
    });
});

// GET endpoint for rooms
app.get('/rooms', (req, res) => {
    console.log("Fetching all rooms");
    
    try {
        const query = `
            SELECT r.Room_No, 
                   r.Hostel_Name, 
                   r.Capacity, 
                   r.Occupied_Beds,
                   CASE WHEN r.Occupied_Beds >= r.Capacity THEN 'occupied' ELSE 'available' END AS status
            FROM Rooms r
        `;
        
        db.query(query, (err, results) => {
            if (err) {
                console.error("Error fetching rooms:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to fetch rooms",
                    error: err.message
                });
            }
            
            console.log(`Found ${results.length} rooms`);
            res.json(results);
        });
    } catch (error) {
        console.error("Unexpected error in /rooms:", error);
        res.status(500).json({
            success: false,
            message: "Server error while fetching rooms",
            error: error.message
        });
    }
});

// GET endpoint to check if student has a room
app.get('/student-room/:studentId', (req, res) => {
    const studentId = req.params.studentId;
    console.log(`Checking room for student: ${studentId}`);
    
    if (!studentId) {
        return res.status(400).json({
            success: false,
            message: "Student ID is required"
        });
    }
    
    try {
        db.query('SELECT Room_No FROM Students WHERE Student_ID = ?', [studentId], (err, results) => {
            if (err) {
                console.error("Error checking student room:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to check student room",
                    error: err.message
                });
            }
            
            if (results.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Student not found"
                });
            }
            
            const roomNo = results[0].Room_No;
            console.log(`Student ${studentId} has room: ${roomNo || 'none'}`);
            
            res.json({
                success: true,
                hasRoom: roomNo !== null,
                roomNo: roomNo || null
            });
        });
    } catch (error) {
        console.error("Unexpected error in /student-room:", error);
        res.status(500).json({
            success: false,
            message: "Server error while checking student room",
            error: error.message
        });
    }
});

// POST endpoint to book a room
app.post('/book-room', (req, res) => {
    const { studentId, roomNo } = req.body;
    console.log(`Booking request: Student ${studentId}, Room ${roomNo}`);
    
    if (!studentId || !roomNo) {
        return res.status(400).json({
            success: false,
            message: "Student ID and Room Number are required"
        });
    }
    
    try {
        // First check if student already has a room
        db.query('SELECT Room_No FROM Students WHERE Student_ID = ?', [studentId], (err, studentResults) => {
            if (err) {
                console.error("Error checking student:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to check student",
                    error: err.message
                });
            }
            
            if (studentResults.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Student not found"
                });
            }
            
            if (studentResults[0].Room_No !== null) {
                return res.status(400).json({
                    success: false,
                    message: `You already have a room assigned: ${studentResults[0].Room_No}`
                });
            }
            
            // Then check if the room has capacity
            db.query('SELECT Capacity, Occupied_Beds FROM Rooms WHERE Room_No = ?', [roomNo], (err, roomResults) => {
                if (err) {
                    console.error("Error checking room:", err);
                    return res.status(500).json({
                        success: false,
                        message: "Failed to check room",
                        error: err.message
                    });
                }
                
                if (roomResults.length === 0) {
                    return res.status(404).json({
                        success: false,
                        message: "Room not found"
                    });
                }
                
                const room = roomResults[0];
                
                if (room.Occupied_Beds >= room.Capacity) {
                    return res.status(400).json({
                        success: false,
                        message: "Room is already at full capacity"
                    });
                }
                
                // Start a transaction to update both tables
                db.beginTransaction(err => {
                    if (err) {
                        console.error("Transaction error:", err);
                        return res.status(500).json({
                            success: false,
                            message: "Transaction error",
                            error: err.message
                        });
                    }
                    
                    // Update student with room number
                    db.query('UPDATE Students SET Room_No = ? WHERE Student_ID = ?', [roomNo, studentId], (err, updateStudentResult) => {
                        if (err) {
                            return db.rollback(() => {
                                console.error("Error updating student:", err);
                                res.status(500).json({
                                    success: false,
                                    message: "Failed to update student",
                                    error: err.message
                                });
                            });
                        }
                        
                        // Increment room occupied beds
                        db.query('UPDATE Rooms SET Occupied_Beds = Occupied_Beds + 1 WHERE Room_No = ?', [roomNo], (err, updateRoomResult) => {
                            if (err) {
                                return db.rollback(() => {
                                    console.error("Error updating room:", err);
                                    res.status(500).json({
                                        success: false,
                                        message: "Failed to update room",
                                        error: err.message
                                    });
                                });
                            }
                            
                            db.commit(err => {
                                if (err) {
                                    return db.rollback(() => {
                                        console.error("Commit error:", err);
                                        res.status(500).json({
                                            success: false,
                                            message: "Commit error",
                                            error: err.message
                                        });
                                    });
                                }
                                
                                console.log(`Successfully booked room ${roomNo} for student ${studentId}`);
                                res.json({
                                    success: true,
                                    message: `Room ${roomNo} has been successfully booked!`
                                });
                            });
                        });
                    });
                });
            });
        });
    } catch (error) {
        console.error("Unexpected error in /book-room:", error);
        res.status(500).json({
            success: false,
            message: "Server error while booking room",
            error: error.message
        });
    }
});


// GET endpoint to fetch student details
app.get('/student-details/:studentId', verifyToken, (req, res) => {
    const studentId = req.params.studentId;
    console.log(`Fetching details for student: ${studentId}`);
    
    if (!studentId) {
        return res.status(400).json({
            success: false,
            message: "Student ID is required"
        });
    }
    
    try {
        // Simple query using only the Students table with exact column names
        const query = `SELECT Student_ID, Name, Course, Year 
                      FROM Students 
                      WHERE Student_ID = ?`;
        
        db.query(query, [studentId], (err, results) => {
            if (err) {
                console.error("Error fetching student details:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to fetch student details",
                    error: err.message
                });
            }
            
            if (results.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Student not found"
                });
            }
            
            const student = results[0];
            console.log(`Found student: ${student.Name}, Course: ${student.Course}, Year: ${student.Year}`);
            
            res.json({
                success: true,
                student: {
                    Student_ID: student.Student_ID,
                    Name: student.Name,
                    Course_Name: student.Course,
                    Year_Of_Study: student.Year
                }
            });
        });
    } catch (error) {
        console.error("Unexpected error in /student-details:", error);
        res.status(500).json({
            success: false,
            message: "Server error while fetching student details",
            error: error.message
        });
    }
});

// Debug endpoint to check if student exists
app.get('/debug-student/:studentId', (req, res) => {
    const studentId = req.params.studentId;
    
    db.query('SELECT * FROM Students WHERE Student_ID = ?', [studentId], (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Database error",
                error: err.message
            });
        }
        
        res.json({
            success: true,
            found: results.length > 0,
            data: results.length > 0 ? results[0] : null
        });
    });
});

// GET all night out passes for a student
app.get('/night-out-passes/:studentId', verifyToken, (req, res) => {
    const studentId = req.params.studentId;
    console.log(`Fetching night out passes for student: ${studentId}`);
    
    if (!studentId) {
        return res.status(400).json({
            success: false,
            message: "Student ID is required"
        });
    }
    
    try {
        const query = `
            SELECT p.Pass_ID, p.Date, p.Place, p.Time_Out, p.Time_In, p.Status,
                   w.Name as Warden_Name
            FROM Night_Out_Passes p
            LEFT JOIN Warden_Admin w ON p.Warden_ID = w.Warden_ID
            WHERE p.Student_ID = ?
            ORDER BY p.Date DESC`;
        
        db.query(query, [studentId], (err, results) => {
            if (err) {
                console.error("Error fetching night out passes:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to fetch night out passes",
                    error: err.message
                });
            }
            
            console.log(`Found ${results.length} night out passes for student ${studentId}`);
            res.json({
                success: true,
                passes: results
            });
        });
    } catch (error) {
        console.error("Unexpected error in /night-out-passes:", error);
        res.status(500).json({
            success: false,
            message: "Server error while fetching night out passes",
            error: error.message
        });
    }
});

// Submit new night out pass request
app.post('/night-out-pass', verifyToken, (req, res) => {
    const { 
        studentId, 
        name, 
        roll, 
        room, 
        parentContact, 
        address, 
        goingDate, 
        goingTime, 
        returnDate, 
        returnTime, 
        vehicle 
    } = req.body;
    
    console.log(`New night out pass request from student: ${studentId}`);
    
    if (!studentId || !name || !goingDate) {
        return res.status(400).json({
            success: false,
            message: "Required fields are missing"
        });
    }
    
    try {
        // Get a new Pass_ID (auto-increment alternative)
        db.query('SELECT MAX(Pass_ID) as maxId FROM Night_Out_Passes', (err, results) => {
            if (err) {
                console.error("Error getting max Pass_ID:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to generate Pass ID",
                    error: err.message
                });
            }
            
            const newPassId = (results[0].maxId || 0) + 1;
            
            // Get the Warden_ID for this student
            db.query('SELECT Warden_ID FROM Students WHERE Student_ID = ?', [studentId], (err, studentResults) => {
                if (err) {
                    console.error("Error fetching student's warden:", err);
                    return res.status(500).json({
                        success: false,
                        message: "Failed to fetch student's warden",
                        error: err.message
                    });
                }
                
                if (studentResults.length === 0) {
                    return res.status(404).json({
                        success: false,
                        message: "Student not found"
                    });
                }
                
                const wardenId = studentResults[0].Warden_ID || 1; // Default to warden ID 1 if not assigned
                
                // Insert the new night out pass
                const query = `
                    INSERT INTO Night_Out_Passes 
                    (Pass_ID, Student_ID, Warden_ID, Date, Place, Time_Out, Time_In, Status)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `;
                
                const params = [
                    newPassId,
                    studentId,
                    wardenId,
                    goingDate,
                    address, // Using address as Place
                    goingTime,
                    returnTime,
                    'Pending' // Initial status is always Pending
                ];
                
                db.query(query, params, (err, result) => {
                    if (err) {
                        console.error("Error creating night out pass:", err);
                        return res.status(500).json({
                            success: false,
                            message: "Failed to create night out pass",
                            error: err.message
                        });
                    }
                    
                    console.log(`Created night out pass with ID: ${newPassId}`);
                    res.status(201).json({
                        success: true,
                        message: "Night out pass request submitted successfully",
                        passId: newPassId
                    });
                });
            });
        });
    } catch (error) {
        console.error("Unexpected error in POST /night-out-pass:", error);
        res.status(500).json({
            success: false,
            message: "Server error while creating night out pass",
            error: error.message
        });
    }
});

// GET all pending night out passes for warden
app.get('/warden/night-out-passes', verifyToken, (req, res) => {
    // Ideally should check if the user is a warden, skipping for brevity
    console.log("Fetching all pending night out passes for warden");
    
    try {
        const query = `
            SELECT p.Pass_ID, p.Student_ID, p.Date, p.Place, p.Time_Out, p.Time_In, p.Status,
                   s.Name as Student_Name, s.Room_No
            FROM Night_Out_Passes p
            JOIN Students s ON p.Student_ID = s.Student_ID
            WHERE p.Status = 'Pending'
            ORDER BY p.Date ASC`;
        
        db.query(query, (err, results) => {
            if (err) {
                console.error("Error fetching pending night out passes:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to fetch pending night out passes",
                    error: err.message
                });
            }
            
            console.log(`Found ${results.length} pending night out passes`);
            res.json({
                success: true,
                passes: results
            });
        });
    } catch (error) {
        console.error("Unexpected error in /warden/night-out-passes:", error);
        res.status(500).json({
            success: false,
            message: "Server error while fetching pending night out passes",
            error: error.message
        });
    }
});


// Update night out pass status (approve/reject)
app.put('/warden/night-out-pass/:passId', verifyToken, (req, res) => {
    const passId = req.params.passId;
    const { status } = req.body; // 'Approved' or 'Rejected'
    
    console.log(`Updating night out pass ${passId} status to: ${status}`);
    
    if (!passId || !status) {
        return res.status(400).json({
            success: false,
            message: "Pass ID and status are required"
        });
    }
    
    if (status !== 'Approved' && status !== 'Rejected') {
        return res.status(400).json({
            success: false,
            message: "Status must be 'Approved' or 'Rejected'"
        });
    }
    
    try {
        const query = `
            UPDATE Night_Out_Passes
            SET Status = ?
            WHERE Pass_ID = ?
        `;
        
        db.query(query, [status, passId], (err, result) => {
            if (err) {
                console.error(`Error updating night out pass status:`, err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to update night out pass status",
                    error: err.message
                });
            }
            
            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Night out pass not found"
                });
            }
            
            console.log(`Successfully updated night out pass ${passId} status to ${status}`);
            res.json({
                success: true,
                message: `Night out pass has been ${status.toLowerCase()}`
            });
        });
    } catch (error) {
        console.error("Unexpected error in PUT /warden/night-out-pass:", error);
        res.status(500).json({
            success: false,
            message: "Server error while updating night out pass status",
            error: error.message
        });
    }
});

// Submit a new complaint
app.post('/submit-complaint', verifyToken, (req, res) => {
    const { studentId, roomNumber, complaintType, description } = req.body;
    
    console.log(`New complaint submission from student: ${studentId}`);
    
    if (!studentId || !complaintType || !description) {
        return res.status(400).json({
            success: false,
            message: "Required fields are missing"
        });
    }
    
    try {
        // Get a new Complaint_ID (auto-increment alternative)
        db.query('SELECT MAX(Complaint_ID) as maxId FROM Complaints', (err, results) => {
            if (err) {
                console.error("Error getting max Complaint_ID:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to generate Complaint ID",
                    error: err.message
                });
            }
            
            const newComplaintId = (results[0].maxId || 0) + 1;
            
            // Get the Warden_ID for this student
            db.query('SELECT Warden_ID FROM Students WHERE Student_ID = ?', [studentId], (err, studentResults) => {
                if (err) {
                    console.error("Error fetching student's warden:", err);
                    return res.status(500).json({
                        success: false,
                        message: "Failed to fetch student's warden",
                        error: err.message
                    });
                }
                
                if (studentResults.length === 0) {
                    return res.status(404).json({
                        success: false,
                        message: "Student not found"
                    });
                }
                
                const wardenId = studentResults[0].Warden_ID || 1; // Default to warden ID 1 if not assigned
                
                // Insert the new complaint
                const query = `
                    INSERT INTO Complaints 
                    (Complaint_ID, Student_ID, Warden_ID, Type, Description, Status)
                    VALUES (?, ?, ?, ?, ?, ?)
                `;
                
                const params = [
                    newComplaintId,
                    studentId,
                    wardenId,
                    complaintType,
                    description,
                    'Pending' // Initial status is always Pending
                ];
                
                db.query(query, params, (err, result) => {
                    if (err) {
                        console.error("Error creating complaint:", err);
                        return res.status(500).json({
                            success: false,
                            message: "Failed to create complaint",
                            error: err.message
                        });
                    }
                    
                    console.log(`Created complaint with ID: ${newComplaintId}`);
                    res.status(201).json({
                        success: true,
                        message: "Complaint submitted successfully",
                        complaintId: newComplaintId
                    });
                });
            });
        });
    } catch (error) {
        console.error("Unexpected error in POST /submit-complaint:", error);
        res.status(500).json({
            success: false,
            message: "Server error while creating complaint",
            error: error.message
        });
    }
});



// GET all complaints for a specific student
app.get('/student-complaints/:studentId', verifyToken, (req, res) => {
    const studentId = req.params.studentId;
    console.log(`Fetching complaints for student: ${studentId}`);
    
    if (!studentId) {
        return res.status(400).json({
            success: false,
            message: "Student ID is required"
        });
    }
    
    try {
        const query = `
            SELECT Complaint_ID, Type, Description, Status
            FROM Complaints
            WHERE Student_ID = ?
            ORDER BY Complaint_ID DESC`;
        
        db.query(query, [studentId], (err, results) => {
            if (err) {
                console.error("Error fetching student complaints:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to fetch complaints",
                    error: err.message
                });
            }
            
            console.log(`Found ${results.length} complaints for student ${studentId}`);
            res.json({
                success: true,
                complaints: results
            });
        });
    } catch (error) {
        console.error("Unexpected error in /student-complaints:", error);
        res.status(500).json({
            success: false,
            message: "Server error while fetching complaints",
            error: error.message
        });
    }
});

// GET all complaints for warden
app.get('/warden/complaints', verifyToken, (req, res) => {
    // Ideally should check if the user is a warden, skipping for brevity
    console.log("Fetching all complaints for warden");
    
    try {
        const query = `
            SELECT c.Complaint_ID, c.Student_ID, c.Type, c.Description, c.Status,
                   s.Name as Student_Name, s.Room_No
            FROM Complaints c
            JOIN Students s ON c.Student_ID = s.Student_ID
            ORDER BY FIELD(c.Status, 'Pending', 'In Process', 'Resolved'), c.Complaint_ID DESC`;
        
        db.query(query, (err, results) => {
            if (err) {
                console.error("Error fetching complaints:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to fetch complaints",
                    error: err.message
                });
            }
            
            console.log(`Found ${results.length} complaints`);
            res.json({
                success: true,
                complaints: results
            });
        });
    } catch (error) {
        console.error("Unexpected error in /warden/complaints:", error);
        res.status(500).json({
            success: false,
            message: "Server error while fetching complaints",
            error: error.message
        });
    }
});

// Update complaint status
app.put('/warden/complaint/:complaintId', verifyToken, (req, res) => {
    const complaintId = req.params.complaintId;
    const { status } = req.body; // 'Pending', 'In Process', or 'Resolved'
    
    console.log(`Updating complaint ${complaintId} status to: ${status}`);
    
    if (!complaintId || !status) {
        return res.status(400).json({
            success: false,
            message: "Complaint ID and status are required"
        });
    }
    
    if (status !== 'Pending' && status !== 'In Process' && status !== 'Resolved') {
        return res.status(400).json({
            success: false,
            message: "Status must be 'Pending', 'In Process', or 'Resolved'"
        });
    }
    
    try {
        const query = `
            UPDATE Complaints
            SET Status = ?
            WHERE Complaint_ID = ?
        `;
        
        db.query(query, [status, complaintId], (err, result) => {
            if (err) {
                console.error(`Error updating complaint status:`, err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to update complaint status",
                    error: err.message
                });
            }
            
            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Complaint not found"
                });
            }
            
            console.log(`Successfully updated complaint ${complaintId} status to ${status}`);
            res.json({
                success: true,
                message: `Complaint status has been updated to ${status}`
            });
        });
    } catch (error) {
        console.error("Unexpected error in PUT /warden/complaint:", error);
        res.status(500).json({
            success: false,
            message: "Server error while updating complaint status",
            error: error.message
        });
    }
});

// GET all notices (for students)
app.get('/notices', (req, res) => {
    console.log("Fetching all notices");
    
    try {
        const query = `
            SELECT n.Notice_ID, n.Title, n.Description, n.Date_Posted, 
                   w.Name as Warden_Name
            FROM Notices n
            JOIN Warden_Admin w ON n.Warden_ID = w.Warden_ID
            ORDER BY n.Date_Posted DESC`;
        
        db.query(query, (err, results) => {
            if (err) {
                console.error("Error fetching notices:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to fetch notices",
                    error: err.message
                });
            }
            
            console.log(`Found ${results.length} notices`);
            res.json({
                success: true,
                notices: results
            });
        });
    } catch (error) {
        console.error("Unexpected error in /notices:", error);
        res.status(500).json({
            success: false,
            message: "Server error while fetching notices",
            error: error.message
        });
    }
});

// POST a new notice (for wardens)
app.post('/warden/add-notice', verifyToken, (req, res) => {
    const { title, description } = req.body;
    const wardenId = req.body.wardenId || 1; // Default to warden ID 1 if not provided
    
    console.log(`New notice from warden ${wardenId}: ${title}`);
    
    if (!title || !description) {
        return res.status(400).json({
            success: false,
            message: "Title and description are required"
        });
    }
    
    try {
        // Get a new Notice_ID
        db.query('SELECT MAX(Notice_ID) as maxId FROM Notices', (err, results) => {
            if (err) {
                console.error("Error getting max Notice_ID:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to generate Notice ID",
                    error: err.message
                });
            }
            
            const newNoticeId = (results[0].maxId || 0) + 1;
            const currentDate = new Date().toISOString().split('T')[0]; // Format as YYYY-MM-DD
            
            // Insert the new notice
            const query = `
                INSERT INTO Notices 
                (Notice_ID, Title, Description, Date_Posted, Warden_ID)
                VALUES (?, ?, ?, ?, ?)
            `;
            
            const params = [
                newNoticeId,
                title,
                description,
                currentDate,
                wardenId
            ];
            
            db.query(query, params, (err, result) => {
                if (err) {
                    console.error("Error creating notice:", err);
                    return res.status(500).json({
                        success: false,
                        message: "Failed to create notice",
                        error: err.message
                    });
                }
                
                console.log(`Created notice with ID: ${newNoticeId}`);
                res.status(201).json({
                    success: true,
                    message: "Notice posted successfully",
                    noticeId: newNoticeId
                });
            });
        });
    } catch (error) {
        console.error("Unexpected error in POST /warden/add-notice:", error);
        res.status(500).json({
            success: false,
            message: "Server error while creating notice",
            error: error.message
        });
    }
});


// Start the Server
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`🔧 Test endpoints:`);
    console.log(`- GET  http://localhost:${PORT}/test-bcrypt`);
    console.log(`- POST http://localhost:${PORT}/test-login`);
    console.log(`- POST http://localhost:${PORT}/debug-login`);
});
