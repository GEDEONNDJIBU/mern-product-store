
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

// Update a player
router.put("/:id", async (req, res) => {
    try {
        const { name, position, number, team } = req.body;

        const player = await Player.findByIdAndUpdate(
            req.params.id,
            { name, position, number, team },
            { new: true, runValidators: true }
        );

        if (!player) {
            return res.status(404).json({
                success: false,
                message: "Player not found"
            });
        }

        res.status(200).json({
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

// Delete a player
router.delete("/:id", async (req, res) => {
    try {
        const player = await Player.findByIdAndDelete(
            req.params.id
        );

        if (!player) {
            return res.status(404).json({
                success: false,
                message: "Player not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Player deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

export default router;

