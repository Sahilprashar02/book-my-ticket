-- Database Setup Script for Book My Ticket Pro

-- 1. Create Tables
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS movies (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    genre VARCHAR(100),
    duration_minutes INTEGER
);

CREATE TABLE IF NOT EXISTS shows (
    id SERIAL PRIMARY KEY,
    movie_id INTEGER REFERENCES movies(id),
    start_time TIMESTAMP NOT NULL,
    price DECIMAL(10, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS seats (
    id SERIAL PRIMARY KEY,
    show_id INTEGER REFERENCES shows(id),
    seat_number VARCHAR(10) NOT NULL,
    status VARCHAR(20) DEFAULT 'available' -- 'available', 'booked'
);

CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    show_id INTEGER REFERENCES shows(id),
    seat_id INTEGER REFERENCES seats(id),
    total_price DECIMAL(10, 2),
    booking_status VARCHAR(20) DEFAULT 'confirmed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Seed Initial Data
INSERT INTO movies (title, genre, duration_minutes) VALUES 
('Inception', 'Sci-Fi', 148),
('The Dark Knight', 'Action', 152),
('Interstellar', 'Sci-Fi', 169);

INSERT INTO shows (movie_id, start_time, price) VALUES 
(1, '2024-04-15 18:00:00', 12.50),
(1, '2024-04-15 21:00:00', 15.00),
(2, '2024-04-16 19:00:00', 10.00);

-- Populate seats for show 1
INSERT INTO seats (show_id, seat_number, status) VALUES 
(1, 'A1', 'available'), (1, 'A2', 'available'), (1, 'A3', 'available'), (1, 'A4', 'available'), (1, 'A5', 'available'),
(1, 'B1', 'available'), (1, 'B2', 'available'), (1, 'B3', 'available'), (1, 'B4', 'available'), (1, 'B5', 'available');
