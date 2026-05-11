# Smart Library RFID Reservation System

A complete college minor project where students can reserve books online, and use their RFID student ID cards to issue them automatically at the library using an ESP32 hardware module.

## Setup Instructions

### 1. Database Setup
1. You must have **MySQL** installed (you can use XAMPP or WAMP).
2. Start your MySQL server.
3. Import the `database.sql` file into your MySQL server to create the `smart_library` database and all required tables. 
   - *Alternatively*, you can copy the contents of `database.sql` and run it in your MySQL client / phpMyAdmin.

### 2. Backend Setup
1. Open a terminal in this project directory (`d:/minor/crazy`).
2. Run `npm install` to install required dependencies (`express`, `mysql2`, `cors`, etc.).
3. Open `server/server.js` and edit the MySQL connection details on **line 20** to match your local MySQL configuration (username and password).
4. Run `npm start` to start the Node.js server. 
5. It should say: `Server is running on http://localhost:3000`.

### 3. ESP32 Hardware Setup
1. Open `esp32/esp32-rfid.ino` using the Arduino IDE.
2. Edit the WiFi credentials at the top of the file to match your local WiFi network.
3. Update the `apiUrl` variable. Replace `192.168.x.x` with the local IP address of the computer running your Node.js server.
4. Connect the MFRC522 RFID module to the ESP32:
   - **SDA (SS)** -> Pin 21
   - **SCK** -> Pin 18
   - **MOSI** -> Pin 23
   - **MISO** -> Pin 19
   - **RST** -> Pin 22
   - **GND** -> GND
   - **3.3V** -> 3.3V
5. Compile and upload the sketch to your ESP32.

### 4. Running the Application
1. Once the backend server is running, open your web browser and navigate to `http://localhost:3000`.
2. **Student Portal:** You can register a new student, login, browse the catalog, and reserve a book.
3. **Admin Portal:** You can access the Admin Dashboard at `http://localhost:3000/admin-login.html`.
   - Default admin credentials: Username: `admin`, Password: `admin123`.

### Viva Demo Workflow
1. Log in as a Student and go to the Dashboard.
2. Click **Reserve Book** for an available book. Check that the status changes to "Reserved" on your reservations page.
3. Log in as the Admin on another tab to see the reservation in the system.
4. **Hardware simulation:** Scan the student's RFID card on the ESP32.
5. The ESP32 sends a request to the backend. The backend identifies the student, finds their reserved book, and changes its status from "Reserved" to "Issued".
6. Refresh the Admin or Student dashboard to see the real-time "Issued" status update.
