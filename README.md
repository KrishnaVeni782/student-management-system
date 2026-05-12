# 🎓 EduTrack – Student Management System

A full-stack web project using **HTML + CSS + JavaScript + Node.js + MySQL**

## 📸 Screenshots

### 📊 Dashboard
![Dashboard](screenshots/dashboard.png)

### ➕ Add Student
![Add Student](screenshots/add_student.png)

### 📋 All Students
![All Students](screenshots/all_students.png)

### ✏️ Edit Student
![Edit Student](screenshots/edit_student_details.png)

### 🔄 After Edit
![After Edit](screenshots/after_edit_details_changes.png)

### 🗑️ Delete Student
![Delete Student](screenshots/delete_student_details.png)

### 🔍 Search
![Search](screenshots/search.png)

---

## 📁 Project Files

```
student-management/
├── index.html     → Frontend (UI)
├── style.css      → Styling (Dark theme)
├── app.js         → Frontend logic (API calls)
├── server.js      → Backend (Node.js + Express)
├── package.json   → Node.js dependencies
└── README.md      → This guide
```

---

## ✅ STEP-BY-STEP SETUP GUIDE

### STEP 1 – Install Node.js
1. Go to https://nodejs.org
2. Download and install the **LTS version**
3. After install, open Command Prompt and verify:
   ```
   node --version
   npm --version
   ```
   You should see version numbers.

---

### STEP 2 – Install MySQL
1. Go to https://dev.mysql.com/downloads/installer/
2. Download **MySQL Community Installer**
3. During setup, set a root password (or leave blank — but remember your choice!)
4. After install, open **MySQL Command Line Client**

---

### STEP 3 – Create the Database
Open MySQL Command Line and run:
```sql
CREATE DATABASE student_db;
USE student_db;
```
That's it! The table (`students`) will be created automatically when you start the server.

---

### STEP 4 – Configure Your MySQL Password in server.js
Open `server.js` in any text editor (Notepad, VS Code, etc.)

Find this section:
```javascript
const db = mysql.createConnection({
  host:     'localhost',
  user:     'root',       // ← your MySQL username
  password: '',           // ← put your MySQL password here
  database: 'student_db'
});
```
Update the `password` field if you set one during MySQL installation.

---

### STEP 5 – Install Project Dependencies
Open **Command Prompt** or **Terminal**, navigate to the project folder:
```
cd path\to\student-management
```
Then run:
```
npm install
```
This installs Express, MySQL2, and CORS automatically.

---

### STEP 6 – Start the Server
```
node server.js
```
You should see:
```
✅ Connected to MySQL database.
✅ students table ready.
🚀 Server running at http://localhost:3000
```

---

### STEP 7 – Open the App
Open your browser and go to:
```
http://localhost:3000
```
🎉 Your Student Management System is running!

---

## 💡 How to Use the App

| Feature | What It Does |
|---|---|
| **Dashboard** | Shows stats: total students, courses, average grade, top student |
| **Add Student** | Fill the form to add a new student to the database |
| **All Students** | View, edit, or delete any student |
| **Search** | Search by name, email, or course |

---

## 🛠️ Tech Stack Explained

| Layer | Technology | Role |
|---|---|---|
| Frontend UI | HTML + CSS | Page structure and dark-theme design |
| Frontend Logic | JavaScript | Form handling, API calls, dynamic rendering |
| Backend Server | Node.js + Express | REST API (handles HTTP requests) |
| Database | MySQL | Stores student records permanently |
| Connector | mysql2 (npm) | Connects Node.js to MySQL |

---

## 🔌 API Endpoints (for reference)

| Method | URL | What It Does |
|---|---|---|
| GET | /api/students | Get all students |
| GET | /api/students/:id | Get one student |
| GET | /api/students/search?q=name | Search students |
| POST | /api/students | Add new student |
| PUT | /api/students/:id | Update student |
| DELETE | /api/students/:id | Delete student |

---

## ❓ Troubleshooting

**"Cannot connect to MySQL"**
→ Make sure MySQL service is running. Open Services → MySQL → Start

**"npm is not recognized"**
→ Node.js is not installed. Go to Step 1.

**"Port 3000 already in use"**
→ Change `const PORT = 3000` to `3001` in server.js

**Page loads but students don't show**
→ Check browser Console (F12) for errors. Make sure server is running.
