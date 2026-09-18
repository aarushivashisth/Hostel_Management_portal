create database DBMS_Project;
use DBMS_Project;
-- Table: Warden_Admin
CREATE TABLE Warden_Admin (
    Warden_ID INT PRIMARY KEY,
    Name VARCHAR(100)
);


-- Table: Hospitality_Admin
CREATE TABLE Hospitality_Admin (
    Hospitality_Admin_ID INT PRIMARY KEY,
    Name VARCHAR(100)
);

-- Table: Rooms
CREATE TABLE Rooms (
    Room_No INT PRIMARY KEY,
    Hostel_Name VARCHAR(50),
    Capacity INT,
    Occupied_Beds INT
);
select * from rooms;
ALTER TABLE Rooms MODIFY COLUMN Room_No BIGINT;


-- Table: Students
CREATE TABLE Students (
    Student_ID bigint PRIMARY KEY,
    Name VARCHAR(100),
    Roll_Number VARCHAR(50) UNIQUE,
    Contact VARCHAR(15),
    Gender VARCHAR(10),
    Room_No bigint,
    Course VARCHAR(50),
    Year INT,
    Warden_ID INT,
    FOREIGN KEY (Room_No) REFERENCES Rooms(Room_No),
    FOREIGN KEY (Warden_ID) REFERENCES Warden_Admin(Warden_ID)
);
ALTER TABLE Students MODIFY Room_No bigint NULL;

INSERT INTO Students (Student_ID, Name, Roll_Number,contact,gender,  Room_No,course,year,warden_id)
VALUES (70577777777, 'Riyaaaaaaaaaa', 89,8989898989,'f', NULL,'B.Tech',1,1);
select* from students;
DESC students;
ALTER TABLE students MODIFY Student_ID INT NOT NULL;
ALTER TABLE students MODIFY Student_ID BIGINT;

DESC students;



-- Table: Night_Out_Passes
CREATE TABLE Night_Out_Passes (
    Pass_ID INT PRIMARY KEY,
    Student_ID BIGINT,  -- Ensure this matches Students.Student_ID
    Warden_ID INT,
    Date DATE,
    Place VARCHAR(50),
    Time_Out TIME,
    Time_In TIME,
    Status VARCHAR(20),
    FOREIGN KEY (Student_ID) REFERENCES Students(Student_ID),
    FOREIGN KEY (Warden_ID) REFERENCES Warden_Admin(Warden_ID)
);


-- Table: Complaints
CREATE TABLE Complaints (
    Complaint_ID INT PRIMARY KEY,
    Student_ID bigint,
    Warden_ID INT,
    Type VARCHAR(50),
    Description TEXT,
    Status VARCHAR(20),
    FOREIGN KEY (Student_ID) REFERENCES Students(Student_ID),
    FOREIGN KEY (Warden_ID) REFERENCES Warden_Admin(Warden_ID)
);


-- Table: Notices
CREATE TABLE Notices (
    Notice_ID INT PRIMARY KEY,
    Title VARCHAR(100),
    Description TEXT,
    Date_Posted DATE,
    Warden_ID INT,
    FOREIGN KEY (Warden_ID) REFERENCES Warden_Admin(Warden_ID)
);

-- Table: Mess_Menu
CREATE TABLE Mess_Menu (
    Menu_ID INT PRIMARY KEY,
    Day VARCHAR(10),
    Meal_Type VARCHAR(50),
    Dish_Name VARCHAR(100),
    Hospitality_Admin_ID INT,
    FOREIGN KEY (Hospitality_Admin_ID) REFERENCES Hospitality_Admin(Hospitality_Admin_ID)
);

-- Table: Special_Orders
CREATE TABLE Special_Orders (
    Order_ID INT PRIMARY KEY,
    Student_ID bigint,
    Hospitality_Admin_ID INT,
    Item_Name VARCHAR(100),
    Quantity INT,
    Price DECIMAL(10,2),
    Order_Date DATE,
    Status VARCHAR(20),
    FOREIGN KEY (Student_ID) REFERENCES Students(Student_ID),
    FOREIGN KEY (Hospitality_Admin_ID) REFERENCES Hospitality_Admin(Hospitality_Admin_ID)
);

-- Table: Payments
CREATE TABLE Payments (
    Payment_ID INT PRIMARY KEY,
    Student_ID bigint,
    Order_ID INT,
    Hospitality_Admin_ID INT,
    Amount DECIMAL(10,2),
    Payment_Date DATE,
    Payment_Status VARCHAR(20),
    FOREIGN KEY (Student_ID) REFERENCES Students(Student_ID),
    FOREIGN KEY (Order_ID) REFERENCES Special_Orders(Order_ID),
    FOREIGN KEY (Hospitality_Admin_ID) REFERENCES Hospitality_Admin(Hospitality_Admin_ID)
);

ALTER TABLE students ADD COLUMN Password VARCHAR(255) DEFAULT 'hostel123';
ALTER TABLE students ADD CONSTRAINT fk_Warden_Admin FOREIGN KEY (Warden_ID) REFERENCES Warden_Admin(Warden_ID);
DESC students;
USE dbms_project;
ALTER TABLE students MODIFY COLUMN Gender VARCHAR(20);

DESC students;





LOAD DATA INFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/rooms.csv'  
INTO TABLE rooms  
FIELDS TERMINATED BY ','  
ENCLOSED BY '"'  
LINES TERMINATED BY '\n'  
IGNORE 1 ROWS  
(Room_No, Hostel_Name, Capacity, Occupied_Beds);
SELECT * FROM rooms;

LOAD DATA INFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/warden_admin.csv'  
INTO TABLE students  
FIELDS TERMINATED BY ','  
ENCLOSED BY '"'  
LINES TERMINATED BY '\n'  
IGNORE 1 ROWS  
(Roll_Number, Name, Course, Room_No, Gender, Student_ID, Contact, Year, Warden_ID);

LOAD DATA INFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/warden_admin.csv' 
INTO TABLE Warden_Admin 
FIELDS TERMINATED BY ','  
ENCLOSED BY '"'  
LINES TERMINATED BY '\n'  
IGNORE 1 ROWS 
(Warden_ID, Name);
select * from Warden_admin;


ALTER TABLE students MODIFY Room_No bigint NOT NULL;

DESC rooms;
DESC students;
ALTER TABLE students DROP FOREIGN KEY students_ibfk_1;

SET FOREIGN_KEY_CHECKS=0;
LOAD DATA INFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/Hostel_finalcsv.csv' 
INTO TABLE students 
FIELDS TERMINATED BY ','  
ENCLOSED BY '"'  
LINES TERMINATED BY '\n'  
IGNORE 1 ROWS 
(Roll_Number, Name, Course, Room_No, Gender, Student_ID, Contact, Year, Warden_ID);
SET FOREIGN_KEY_CHECKS=1;

ALTER TABLE students ADD CONSTRAINT students_ibfk_1 
FOREIGN KEY (Room_No) REFERENCES rooms(Room_No) ON DELETE CASCADE;

SELECT CONSTRAINT_NAME
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_NAME = 'students' AND COLUMN_NAME = 'Room_No';

ALTER TABLE students DROP FOREIGN KEY students_ibfk_1;

ALTER TABLE students 
ADD CONSTRAINT students_ibfk_1 
FOREIGN KEY (Room_No) REFERENCES rooms(Room_No) ON DELETE CASCADE;

SET FOREIGN_KEY_CHECKS=0;

LOAD DATA INFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/Hostel_finalcsv.csv' 
INTO TABLE students 
FIELDS TERMINATED BY ','  
ENCLOSED BY '"'  
LINES TERMINATED BY '\n'  
IGNORE 1 ROWS 
(Roll_Number, Name, Course, Room_No, Gender, Student_ID, Contact, Year, Warden_ID);

SET FOREIGN_KEY_CHECKS=1;
SHOW CREATE TABLE students;


ALTER TABLE students 
ADD CONSTRAINT fk_Room_No 
FOREIGN KEY (Room_No) REFERENCES rooms(Room_No) 
ON DELETE CASCADE;

SELECT DISTINCT Room_No FROM students WHERE Room_No NOT IN (SELECT Room_No FROM rooms);

LOAD DATA INFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/rooms.csv' 
INTO TABLE rooms 
FIELDS TERMINATED BY ','  
ENCLOSED BY '"'  
LINES TERMINATED BY '\n'  
IGNORE 1 ROWS;

SELECT * FROM rooms WHERE Room_No = 11;

SELECT DISTINCT Room_No FROM students WHERE Room_No NOT IN (SELECT Room_No FROM rooms);

INSERT INTO rooms (Room_No, Hostel_Name, Capacity, Occupied_Beds) 
VALUES (11, 'NMIMS Girls Hostel Nayagaon', 2, 2);

SELECT DISTINCT Room_No FROM students WHERE Room_No NOT IN (SELECT Room_No FROM rooms);

ALTER TABLE Students DROP FOREIGN KEY fk_Room_No;

SELECT CONSTRAINT_NAME 
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
WHERE TABLE_NAME = 'Students' AND COLUMN_NAME = 'Room_No';

DROP TABLE IF EXISTS Rooms;

CREATE TABLE Rooms (
    Room_No BIGINT PRIMARY KEY,
    Hostel_Name VARCHAR(255) NOT NULL,
    Capacity INT NOT NULL,
    Occupied_Beds INT NOT NULL
);

LOAD DATA INFILE "C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/rooms.csv"
INTO TABLE Rooms
FIELDS TERMINATED BY ',' 
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(Room_No, Hostel_Name, Capacity, Occupied_Beds);

select * from rooms;

SELECT Room_No, 
       CASE 
           WHEN Occupied_Beds >= Capacity THEN 'occupied' 
           ELSE 'available' 
       END AS status 
FROM Rooms;

SELECT rooms.Room_No,  -- Explicitly refer to rooms table
       CASE 
           WHEN students.Student_ID IS NOT NULL THEN 'occupied'
           ELSE 'available'
       END AS status 
FROM rooms 
LEFT JOIN students ON rooms.Room_No = students.Room_No;


SELECT s.Room_No, COUNT(s.Student_ID) AS student_count, r.Capacity
FROM students s
JOIN rooms r ON s.Room_No = r.Room_No
GROUP BY s.Room_No, r.Capacity
HAVING COUNT(s.Student_ID) > r.Capacity;


SELECT Student_ID, Room_No, COUNT(*) 
FROM students
GROUP BY Student_ID, Room_No
HAVING COUNT(*) > 1;

DELETE FROM students 
WHERE Student_ID IN (
    SELECT Student_ID FROM (
        SELECT Student_ID, Room_No, COUNT(*) AS count 
        FROM students 
        GROUP BY Student_ID, Room_No 
        HAVING count > 1
    ) AS subquery
);




SELECT * FROM students WHERE Room_No IN (106, 303);

DELETE FROM students 
WHERE Room_No = 106 
ORDER BY Student_ID DESC 
LIMIT 2;



ALTER TABLE students ADD CONSTRAINT chk_capacity
CHECK ((SELECT COUNT(*) FROM students WHERE Room_No = students.Room_No) <= 
       (SELECT Capacity FROM rooms WHERE Room_No = students.Room_No));

INSERT INTO students (Student_ID, Name, Roll_Number, Contact, Gender, Room_No, Course, Year, Warden_ID)
VALUES 
    (70022400789, 'Shreya Hooda', '37', '8396008243', 'F', 303, 'BTECH', 1, 1),
    (81012400450, 'Anika', '28', '8263992953', 'F', 303, 'BALLB', 1, 1);
    
SELECT * FROM students WHERE Room_No IN (106, 303);

SELECT Student_ID, Name, Password FROM students WHERE Student_ID IN (70022400789, 81012400450);

ALTER TABLE students ADD COLUMN Role VARCHAR(20);
ALTER TABLE students ALTER COLUMN Role SET DEFAULT 'student';
select * from students;
SET SQL_SAFE_UPDATES = 0;
UPDATE students SET Role = 'student' WHERE Role IS NULL;
select * from Warden_Admin;

LOAD DATA INFILE "C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/hospitality_admin.csv"
INTO TABLE Hospitality_Admin
FIELDS TERMINATED BY ',' 
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(Hospitality_Admin_ID, Name);

select * from Hospitality_Admin;
ALTER TABLE Hospitality_Admin ADD COLUMN Role VARCHAR(20);
UPDATE Hospitality_Admin SET Role = 'hospitality_Admin' WHERE Role IS NULL;

ALTER TABLE Hospitality_Admin ADD COLUMN Role VARCHAR(20);
UPDATE Hospitality_Admin SET Role = 'hospitality_Admin' WHERE Role IS NULL;

ALTER TABLE Warden_admin ADD COLUMN Role VARCHAR(20);
UPDATE warden_admin SET Role = 'warden_admin' WHERE Role IS NULL;

ALTER TABLE Warden_Admin ADD COLUMN Password VARCHAR(100) DEFAULT 'nmims@123';
ALTER TABLE Hospitality_Admin ADD COLUMN Password VARCHAR(100) DEFAULT 'nmims@123';

SELECT * FROM students;

INSERT INTO Night_Out_Passes (Pass_ID, Student_ID, Warden_ID, Date, Place, Time_Out, Time_In, Status)
VALUES
(1, 70572300029, 1, '2025-04-05', 'Delhi', '09:00:00', '20:00:00', 'Approved'),
(2, 70572300014, 1, '2025-04-10', 'Noida', '10:00:00', '21:00:00', 'Pending');

INSERT INTO Complaints (Complaint_ID, Student_ID, Warden_ID, Type, Description, Status)
VALUES
(1, 70572300029, 1, 'Plumbing', 'Leaking tap in the bathroom', 'Pending'),
(2, 70572300014, 1, 'Electricity', 'Fan not working in Room 108', 'Resolved');

INSERT INTO Notices (Notice_ID, Title, Description, Date_Posted, Warden_ID)
VALUES
(1, 'Mess Maintenance', 'Mess closed on 6th April (1pm to 2 pm) for cleaning.', '2025-04-01', 1),
(2, 'Fire Drill', 'Fire drill on 10th April at 4 PM.', '2025-04-02', 1);


INSERT INTO Special_Orders (Order_ID, Student_ID, Hospitality_Admin_ID, Item_Name, Quantity, Price, Order_Date, Status)
VALUES
(1, 70572300029, 1, 'Tea', 1, 15.00, '2025-04-01', 'Delivered'),
(2, 70572300014, 1, 'Maggie', 2, 80.00, '2025-04-01', 'Delivered'),
(3, 70572300007, 1, 'Coffee', 1, 30.00, '2025-04-01', 'Pending');

INSERT INTO Payments (Payment_ID, Student_ID, Order_ID, Hospitality_Admin_ID, Amount, Payment_Date, Payment_Status)
VALUES
(1, 70572300029, 1, 1, 15.00, '2025-04-01', 'Paid'),
(2, 70572300014, 2, 1, 80.00, '2025-04-01', 'Paid'),
(3, 70572300007, 3, 1, 30.00, '2025-04-01', 'Pending');


-- normalizing special orders table
DROP TABLE IF EXISTS Payments;

DROP TABLE IF EXISTS Special_Orders;

CREATE TABLE Items (
    Item_ID INT PRIMARY KEY,
    Item_Name VARCHAR(100),
    Price DECIMAL(10,2)
);

INSERT INTO Items (Item_ID, Item_Name, Price) VALUES
(1, 'Tea', 15.00),
(2, 'Coffee', 30.00),
(3, 'Maggie', 40.00),
(4, 'Sandwich', 50.00);


CREATE TABLE Special_Orders (
    Order_ID INT PRIMARY KEY,
    Student_ID BIGINT,
    Hospitality_Admin_ID INT,
    Item_ID INT,
    Quantity INT,
    Order_Date DATE,
    Status VARCHAR(20),
    FOREIGN KEY (Student_ID) REFERENCES Students(Student_ID),
    FOREIGN KEY (Hospitality_Admin_ID) REFERENCES Hospitality_Admin(Hospitality_Admin_ID),
    FOREIGN KEY (Item_ID) REFERENCES Items(Item_ID)
);

CREATE TABLE Payments (
    Payment_ID INT PRIMARY KEY,
    Student_ID BIGINT,
    Order_ID INT,
    Hospitality_Admin_ID INT,
    Amount DECIMAL(10,2),
    Payment_Date DATE,
    Payment_Status VARCHAR(20),
    FOREIGN KEY (Student_ID) REFERENCES Students(Student_ID),
    FOREIGN KEY (Order_ID) REFERENCES Special_Orders(Order_ID),
    FOREIGN KEY (Hospitality_Admin_ID) REFERENCES Hospitality_Admin(Hospitality_Admin_ID)
);

INSERT INTO Special_Orders (Order_ID, Student_ID, Hospitality_Admin_ID, Item_ID, Quantity, Order_Date, Status)
VALUES
(1, 70572300029, 1, 1, 2, '2025-04-01', 'Delivered'),  -- Tea x2
(2, 70572300014, 1, 3, 1, '2025-04-02', 'Pending'),   -- Maggie x1
(3, 70572300007, 1, 4, 1, '2025-04-03', 'Delivered'); -- Sandwich x1

INSERT INTO Payments (Payment_ID, Student_ID, Order_ID, Hospitality_Admin_ID, Amount, Payment_Date, Payment_Status)
VALUES
(1, 70572300029, 1, 1, 30.00, '2025-04-01', 'Paid'),
(2, 70572300014, 2, 1, 40.00, '2025-04-02', 'Pending'),
(3, 70572300007, 3, 1, 50.00, '2025-04-03', 'Paid');

SELECT Student_ID, Password FROM Students;
SHOW COLUMNS FROM Students;
select * from students;
SELECT Student_ID, Password FROM Students LIMIT 5;

SELECT Student_ID, Name, Course, Year FROM Students WHERE Student_ID = '70572300029';