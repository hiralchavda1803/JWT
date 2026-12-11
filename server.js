
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import dns from "node:dns";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "./models/User.js";
import authenticateToken from "./middleware/auth.js";

dotenv.config();

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// MongoDB Connection

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("Connected to MongoDB");
    })
    .catch((error) => {
        console.error("Error connecting to MongoDB:", error);
    });


// Home Route
// localhost:3000

app.get("/", (req, res) => {
    res.send("JWT Server Running");
});


// Register API

app.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const userExist = await User.findOne({ email: email });

        if (userExist) {
            return res.json({
                message: "User Already Exists"
            });
        }
        else {
            const hashPassword = await bcrypt.hash(password, 10);

            const newUser = new User({
                username: username,
                email: email,
                password: hashPassword
            });

            await newUser.save();

            res.json({
                message: "User Registered Successfully",
                user: {
                    username: newUser.username,
                    email: newUser.email
                }
            });
        }

    } catch (error) {
        res.json({
            message: "Error Registering User",
            error: error.message
        });
    }
});


// Login API

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email: email });

        console.log(user);

        if (!user) {
            return res.json({
                message: "User Not Found"
            });
        }
        else {
            const isPassword = await bcrypt.compare(password, user.password);

            if (!isPassword) {
                return res.json({
                    message: "Invalid Password"
                });
            }
            else {
                const token = jwt.sign(
                    { email: user.email, },
                    process.env.JWT_SECRET,
                    { expiresIn: "1h" }
                );

                res.json({
                    message: "Login Successful",
                    token: token
                });
            }
        }

    } catch (error) {
        res.json({
            message: "Error Login User",
            error: error.message
        });
    }
});



app.get("/protected", authenticateToken, (req, res) => {
    res.json({
        message: "Protected Route Accessed",
        user: req.user
    });
});



// Server Listen

app.listen(process.env.PORT, () => {
    console.log(`Server is running on port `);
});
