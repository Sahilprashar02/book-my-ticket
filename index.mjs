import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { dirname } from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";
import { query, getClient } from "./db.mjs";
import { auth } from "./auth.mjs";

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// --- SWAGGER ---
const swaggerOptions = {
    definition: {
        openapi: "3.0.0",
        info: { title: "Book My Ticket Pro API", version: "2.0.0" },
        components: { securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } } },
    },
    apis: ["./index.mjs"],
};
const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// --- API ENDPOINTS ---

/**
 * @swagger
 * /register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 */
app.post("/register", async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ error: "Missing fields" });
        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await query("INSERT INTO users (username, password) VALUES ($1, $2) RETURNING id, username", [username, hashedPassword]);
        res.status(201).json(result.rows[0]);
    } catch (ex) {
        res.status(400).json({ error: "User already exists or error occurred" });
    }
});

/**
 * @swagger
 * /login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 */
app.post("/login", async (req, res) => {
    const { username, password } = req.body;
    const result = await query("SELECT * FROM users WHERE username = $1", [username]);
    if (result.rowCount === 0) return res.status(400).json({ error: "Invalid credentials" });
    const user = result.rows[0];
    if (!await bcrypt.compare(password, user.password)) return res.status(400).json({ error: "Invalid credentials" });
    const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: "1h" });
    res.json({ token, user: { id: user.id, username: user.username } });
});

/**
 * @swagger
 * /movies:
 *   get:
 *     summary: Get all movies
 *     tags: [Public]
 */
app.get("/movies", async (req, res) => {
    const result = await query("SELECT * FROM movies");
    res.json(result.rows);
});

/**
 * @swagger
 * /shows/{movieId}:
 *   get:
 *     summary: Get shows for a movie
 *     tags: [Public]
 */
app.get("/shows/:movieId", async (req, res) => {
    const result = await query("SELECT * FROM shows WHERE movie_id = $1", [req.params.movieId]);
    res.json(result.rows);
});

/**
 * @swagger
 * /seats/{showId}:
 *   get:
 *     summary: Get seats for a show
 *     tags: [Public]
 */
app.get("/seats/:showId", async (req, res) => {
    const result = await query("SELECT * FROM seats WHERE show_id = $1 ORDER BY id ASC", [req.params.showId]);
    res.json(result.rows);
});

/**
 * @swagger
 * /seats:
 *   get:
 *     summary: Legacy endpoint - returns all seats
 *     tags: [Public]
 */
app.get("/seats", async (req, res) => {
    const result = await query("SELECT * FROM seats ORDER BY id ASC");
    res.json(result.rows);
});

/**
 * @swagger
 * /{id}/{name}:
 *   put:
 *     summary: Book a seat (In-depth transaction)
 *     tags: [Booking]
 *     security: [{ bearerAuth: [] }]
 */
app.put("/:id/:name", auth, async (req, res) => {
    const seatId = req.params.id;
    const userName = req.params.name;
    const userId = req.user.id;

    const conn = await getClient();
    try {
        await conn.query("BEGIN");

        // 1. Lock and Verify Seat
        const seatRes = await conn.query("SELECT s.*, sh.price as show_price FROM seats s JOIN shows sh ON s.show_id = sh.id WHERE s.id = $1 AND s.status = 'available' FOR UPDATE", [seatId]);
        if (seatRes.rowCount === 0) {
            await conn.query("ROLLBACK");
            return res.status(400).json({ error: "Seat not available" });
        }
        const seat = seatRes.rows[0];

        // 2. Update Seat Status
        await conn.query("UPDATE seats SET status = 'booked' WHERE id = $1", [seatId]);

        // 3. Create Depth Record in BOOKINGS table
        const bookingSql = `
            INSERT INTO bookings (user_id, show_id, seat_id, total_price, booking_status) 
            VALUES ($1, $2, $3, $4, 'confirmed') 
            RETURNING id
        `;
        const bookingRes = await conn.query(bookingSql, [userId, seat.show_id, seatId, seat.show_price]);

        await conn.query("COMMIT");
        res.json({ 
            message: "Booking confirmed", 
            bookingId: bookingRes.rows[0].id,
            seat: seat.seat_number,
            price: seat.show_price,
            user: userName
        });
    } catch (err) {
        await conn.query("ROLLBACK");
        console.error(err);
        res.status(500).json({ error: "Transaction failed" });
    } finally {
        conn.release();
    }
});

app.listen(port, () => console.log(`Server starting on port: ${port}`));
