# Store Rating Platform

A full-stack web application that allows users to register, search, and submit ratings (from 1 to 5 stars) for registered stores on the platform. It features a role-based access control system (RBAC) supporting **System Administrators**, **Store Owners**, and **Normal Users**.

---

## 🚀 Tech Stack

- **Frontend**: React.js (built with Vite), TailwindCSS (v4) for responsive styling, and Lucide React icons.
- **Backend**: Node.js & Express.js.
- **Database**: MySQL (relational database schema utilizing the `mysql2/promise` driver).
- **Authentication**: Stateless JWT (JSON Web Tokens) and bcryptjs for secure password hashing.

---

## 📋 Features & User Roles

The system operates under a single login entry point with role-based routing and features:

### 1. System Administrator
- **Dashboard Summary**: Displays total number of users, total number of stores, and total number of submitted ratings.
- **Store & User Management**:
  - Add new stores (automatically generates a corresponding Store Owner account).
  - Add new users (both Normal Users and Admin Users).
- **Listings & Filters**:
  - View all stores with Name, Email, Address, and Overall Average Rating.
  - View all normal/admin users with Name, Email, Address, and Role.
  - Detail view for any user. If the user is a Store Owner, their store's rating is displayed.
  - Apply instant filters based on Name, Email, Address, and Role.
  - Full table sorting capabilities (ascending/descending) for all columns.
- **Logout**: Securely log out and invalidate the session.

### 2. Normal User
- **Self Registration**: Sign up using the signup form.
- **Store Browser**:
  - View a list of all registered stores with Store Name, Address, Overall Rating, and the user's previously submitted rating.
  - Search stores instantly by Name and Address.
  - Sort store listings ascending/descending by name, address, overall rating, or user rating.
- **Rating Submissions**:
  - Submit ratings (1 to 5 stars) for individual stores.
  - Modify previously submitted ratings.
- **Profile Management**: Update password after logging in.
- **Logout**: Securely log out.

### 3. Store Owner
- **Dashboard Stats**: See the average rating of their own store.
- **User Ratings Feed**: View a detailed list of all users who have submitted ratings for their store (including user's Name, Email, Address, and rating score).
- **Profile Management**: Update password after logging in.
- **Logout**: Securely log out.

---

## 🔒 Form & Field Validations

All forms (registration, store creation, user creation, password changes) enforce the following rules:

- **Name**: Must be between `20` and `60` characters.
- **Address**: Maximum of `400` characters.
- **Password**: Between `8` and `16` characters; must contain at least one uppercase letter and one special character (e.g., `@`, `!`, `#`).
- **Email**: Must adhere to standard email format validation rules.
- **Rating**: Enforced to be an integer between `1` and `5`.

---

## 🗄️ Database Schema Design

The MySQL schema is automatically generated on server startup (see `backend/db.js`).

```mermaid
erDiagram
    stores {
        int id PK
        varchar_60 name
        varchar_255 email UK
        varchar_400 address
        timestamp created_at
    }
    
    users {
        int id PK
        varchar_60 name
        varchar_255 email UK
        varchar_255 password
        varchar_400 address
        enum_role role
        int store_id FK
        timestamp created_at
    }

    ratings {
        int id PK
        int user_id FK
        int store_id FK
        int rating
        timestamp created_at
    }

    stores ||--o| users : "managed by"
    users ||--o{ ratings : "submits"
    stores ||--o{ ratings : "receives"
```

### Table Definitions

1. **`stores`**:
   - `id` (INT, Primary Key, Auto-increment)
   - `name` (VARCHAR(60), NOT NULL)
   - `email` (VARCHAR(255), NOT NULL, UNIQUE)
   - `address` (VARCHAR(400), NOT NULL)
   - `created_at` (TIMESTAMP)

2. **`users`**:
   - `id` (INT, Primary Key, Auto-increment)
   - `name` (VARCHAR(60), NOT NULL)
   - `email` (VARCHAR(255), NOT NULL, UNIQUE)
   - `password` (VARCHAR(255), NOT NULL)
   - `address` (VARCHAR(400), NOT NULL)
   - `role` (ENUM('admin', 'user', 'store_owner'), NOT NULL)
   - `store_id` (INT, NULL, Foreign Key -> `stores.id` on delete SET NULL)
   - `created_at` (TIMESTAMP)

3. **`ratings`**:
   - `id` (INT, Primary Key, Auto-increment)
   - `user_id` (INT, NOT NULL, Foreign Key -> `users.id` on delete CASCADE)
   - `store_id` (INT, NOT NULL, Foreign Key -> `stores.id` on delete CASCADE)
   - `rating` (INT, NOT NULL, values 1-5)
   - `created_at` (TIMESTAMP)
   - *Constraint*: Composite Unique Key on `(user_id, store_id)` prevents multiple ratings from the same user for the same store.

---

## 🛠️ Setup & Installation Instructions

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- [MySQL Server](https://www.mysql.com/)

---

### Step 1: Clone and Configuration

1. In the `backend` folder, check the environment variables in `.env` (or create one):
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=YOUR_MYSQL_PASSWORD
   DB_NAME=store_rating_db
   JWT_SECRET=supersecretkey12345
   ```

---

### Step 2: Database Initialization

- Make sure your MySQL Server is running. 
- You do **not** need to manually create tables or the database. The Express server automatically initializes the `store_rating_db` database and runs table creation queries upon startup.
- During initial startup, the backend automatically seeds a default **System Administrator** account if none exists.
  - **Admin Email**: `admin@dashboard.com`
  - **Admin Password**: `Admin123!`

---

### Step 3: Start the Backend

1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. Start the server in development mode (using nodemon):
   ```bash
   npm run dev
   ```
   *The server will start on `http://localhost:5000`.*

---

### Step 4: Start the Frontend

1. Open another terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   *The frontend will run on `http://localhost:5173` (or the next available port).*

---

## 🔗 API Endpoints

### Authentication `/api/auth`
- `POST /register`: Registers a new normal user. Enforces field validations.
- `POST /login`: Log in any user. Returns JWT and user payload (with role).
- `POST /change-password`: Update password (requires authentication header).

### System Administrator `/api/admin`
- `GET /dashboard-stats`: Returns summary counts of users, stores, and ratings.
- `POST /stores`: Adds a new store and registers its store owner.
- `POST /users`: Adds a new Admin or Normal User.
- `GET /stores`: Fetch all stores with overall rating, supports filtering & sorting.
- `GET /users`: Fetch all users with roles/details, supports filtering & sorting.

### Normal User `/api/user`
- `GET /stores`: Browse stores with user rating and overall rating, supports search/sorting.
- `POST /ratings`: Submit a new rating or modify an existing one (1-5).

### Store Owner `/api/store-owner`
- `GET /dashboard`: Fetches the store's average rating and a list of users who submitted reviews.
