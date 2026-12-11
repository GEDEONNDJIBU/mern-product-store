
import mongoose from "mongoose";

const playerSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        position: {
            type: String,
            required: true
        },
        number: {
            type: Number,
            required: true,
            min: 1,
            max: 99,
            validate: Number.isInteger
        },
        team: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        timestamps: true,
        collection: "players"
    }
);

const Player = mongoose.model("Player", playerSchema);

export default Player;

