import "dotenv/config";
import express from "express";
import session from "express-session";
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

// Logout
app.post("/api/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Logout failed"
            });
        }

        res.clearCookie("connect.sid");
        res.json({ message: "Logged out successfully" });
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

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
