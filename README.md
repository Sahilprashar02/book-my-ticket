# Book My Ticket Pro 🎟️

A professional-grade movie ticket booking platform with a deep relational database architecture, secure authentication, and concurrency-safe transactions. This project was built to exceed the requirements of the "Backend Ninja" hackathon track.

## 🚀 Pro Features

-   **Deep Relational Schema**: Moves beyond simple tables to a full-depth architecture including `users`, `movies`, `shows`, `seats`, and a dedicated `bookings` transaction log.
-   **Atomic Transactions**: Multi-step booking process (Seat Update + Booking Record Creation) wrapped in SQL `BEGIN/COMMIT` blocks for 100% data integrity.
-   **Concurrency Protection**: Implements `FOR UPDATE` row-level locking to prevent double-booking of seats under high concurrent load.
-   **Full Swagger Documentation**: Interactive API testing available at `/api-docs`.
-   **JWT Authentication**: Secure stateless sessions with password hashing via `bcrypt`.
-   **Premium Glassmorphism UI**: High-fidelity dark mode frontend using modern design principles.

## 🏛️ Database Architecture

The system utilizes a complex relational model to handle high-depth information:

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : "places"
    MOVIES ||--o{ SHOWS : "has"
    SHOWS ||--o{ SEATS : "contains"
    SHOWS ||--o{ BOOKINGS : "recorded_in"
    SEATS ||--o{ BOOKINGS : "reserved_by"

    USERS {
        int id PK
        string username
        string password
    }
    MOVIES {
        int id PK
        string title
        string genre
        int duration
    }
    SHOWS {
        int id PK
        int movie_id FK
        timestamp start_time
        decimal price
    }
    SEATS {
        int id PK
        int show_id FK
        string seat_number
        string status
    }
    BOOKINGS {
        int id PK
        int user_id FK
        int show_id FK
        int seat_id FK
        decimal total_price
        string status
    }
```

## 📋 Quick Start

### 1. Database Setup
Ensure you have PostgreSQL running on your local machine (Port `5432`). Create the database and run the setup script:

```bash
psql -U postgres -c "CREATE DATABASE book_my_ticket_db;"
psql -U postgres -d book_my_ticket_db -f setup.sql
```

### 2. Configure Environment
Update your `.env` file:
```env
PORT=8080
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=book_my_ticket_db
JWT_SECRET=super_secret_key
```

### 3. Install & Run
```bash
npm install
node index.mjs
```

## 🌐 API Overview

| Category | Endpoint | Method | Description | Auth |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `/register` | `POST` | Create a new account | No |
| **Auth** | `/login` | `POST` | Authenticate & get JWT | No |
| **Browser** | `/movies` | `GET` | List all available movies | No |
| **Browser** | `/shows/:id` | `GET` | Get showtimes for a movie | No |
| **Booking** | `/seats/:id` | `GET` | Get seat map for a show | No |
| **Booking** | `/:id/:name` | `PUT` | Securely book a specific seat | **Yes** |

Explore the full interactive documentation at:
👉 **[http://localhost:8080/api-docs](http://localhost:8080/api-docs)**

---
Built with ❤️ for the Chai Aur SQL Hackathon.
