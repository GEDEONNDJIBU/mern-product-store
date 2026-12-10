import "dotenv/config";
import express from "express";
import session from "express-session";
import mongoose from "mongoose";
import path from "path";

const app = express();
const PORT = process.env.PORT || 5000;
const __dirname = path.resolve();
const production = process.env.NODE_ENV === "production";

if (!process.env.SESSION_SECRET || !process.env.APP_PASSWORD) {
    throw new Error("Missing authentication environment variables");
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set("trust proxy", 1);

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: production,
        httpOnly: true,
        sameSite: "lax",
        maxAge: 3600000
    }
}));

// Login
app.post("/api/login", (req, res) => {
    const { username, password } = req.body;

    if (
        username === "web215user" &&
        password === process.env.APP_PASSWORD
    ) {
        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({
                    message: "Login failed"
                });
            }

            req.session.user = username;

            res.json({
                success: true,
                message: "You're logged in!"
            });
        });
    } else {
        res.status(401).json({
            success: false,
            message: "Invalid username or password"
        });
    }
});

// Check authentication
app.get("/api/auth", (req, res) => {
    res.json({
        authenticated: Boolean(req.session.user)
    });
});

// Protected dashboard
app.get("/api/dashboard", (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Please log in first"
        });
    }

    res.json({
        message: "Welcome to Golden Nighthawk Soccer Manager!"
    });
});

// Retrieve players from MongoDB
app.get("/api/players", async (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Please log in first"
        });
    }

    try {
        const players = await mongoose.connection.db
            .collection("players")
            .find({})
            .toArray();

        res.json({
            success: true,
            data: players
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve players"
        });
    }
});

// Logout
app.post("/api/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Logout failed"
            });
        }

        res.clearCookie("connect.sid");
        res.json({
            message: "Logged out successfully"
        });
    });
});

// Serve React frontend
app.use(express.static(
    path.join(__dirname, "frontend/dist")
));

app.get(/.*/, (req, res) => {
    res.sendFile(
        path.resolve(__dirname, "frontend", "dist", "index.html")
    );
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
    dbName: "soccer_manager"
})
    .then(() => {
        console.log("MongoDB connected successfully");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    });
