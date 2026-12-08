# Student Management REST API (Node.js, Express.js & MySQL)

A RESTful backend API for registering, retrieving, searching, updating, and deleting student records using **Node.js**, **Express.js**, and **MySQL** (`mysql2/promise`).

## Repository Structure

```text
student-management-api/
├── database/
│   └── schema.sql                                      # MySQL database, table DDL & sample seed data
├── postman/
│   └── Student_Management_API.postman_collection.json  # Ready-to-import Postman collection
├── src/
│   ├── config/
│   │   └── db.js                                       # MySQL connection pool & connectivity check
│   ├── controllers/
│   │   └── studentController.js                        # Register, retrieve, update & delete handlers
│   ├── middleware/
│   │   ├── errorHandler.js                             # Centralized 404 & MySQL/JSON error handling
│   │   └── validateStudent.js                          # Payload & route ID validation middleware
│   ├── routes/
│   │   └── studentRoutes.js                            # /api/students REST endpoints
│   └── app.js                                          # Express app configuration & /api/health
├── tests/
│   └── studentRoutes.test.js                           # Automated HTTP endpoint & validation tests
├── .env.example                                        # Environment variables template
├── .gitignore
├── LICENSE
├── package-lock.json
├── package.json
├── README.md
└── server.js                                           # Startup entry point (verifies DB & listens)
```

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Verify server status & MySQL connectivity (`SELECT 1`) |
| `POST` | `/api/students` | Register a new student |
| `GET` | `/api/students` | Retrieve all students (supports `?search=`, `?department=`, `?year=`) |
| `GET` | `/api/students/:id` | Retrieve a student by ID |
| `PUT` | `/api/students/:id` | Update a student record by ID |
| `DELETE` | `/api/students/:id` | Delete a student record by ID |

## Setup & Run Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Create the MySQL database and `students` table:**
   Run [database/schema.sql](database/schema.sql) in MySQL Workbench or the MySQL CLI:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
3. **Configure environment variables:**
   Copy `.env.example` to `.env` and set your MySQL password:
   ```bash
   cp .env.example .env
   ```
4. **Start the server:**
   ```bash
   npm run dev
   ```
   On startup, the server verifies the MySQL connection and listens at `http://localhost:5000`.
5. **Run automated tests:**
   ```bash
   npm test
   ```

## Test with Postman

1. Open **Postman** and click **Import**.
2. Select `postman/Student_Management_API.postman_collection.json`.
3. Run **1. Health Check** (`GET http://localhost:5000/api/health`) to confirm MySQL connectivity, then test **Register**, **Get All**, **Search & Filter**, **Get by ID**, **Update**, and **Delete**.

## Push to GitHub

```bash
git init
git add .
git commit -m "Build Student Management REST API with Node.js, Express, and MySQL"
git branch -M main
git remote add origin https://github.com/Aayush3343/student-management-api.git
git push -u origin main
```

Share your **GitHub repository link** and **LinkedIn post link** (with Postman test screenshots) on your dashboard.
