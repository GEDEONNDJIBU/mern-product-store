import express from "express";
import Player from "../models/player.model.js";

const router = express.Router();

// Require login
router.use((req, res, next) => {
    if (!req.session?.user) {
        return res.status(401).json({
            success: false,
            message: "Please log in first"
        });
    }

    next();
});

// Get all players
router.get("/", async (req, res) => {
    try {
        const players = await Player.find({});

        res.status(200).json({
            success: true,
            data: players
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Create a new player
router.post("/", async (req, res) => {
    try {
        const { name, position, number, team } = req.body;

        const player = await Player.create({
            name,
            position,
            number,
            team
        });

        res.status(201).json({
            success: true,
            data: player
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

export default router;
