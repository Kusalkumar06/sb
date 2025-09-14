import bcrypt from 'bcrypt';
import express from "express";
import z from "zod";
import "dotenv/config";
import mongoose from 'mongoose';
import { UserModel } from './db.js';
import jwt from "jsonwebtoken";
const app = express();
app.use(express.json());
app.get('/', (req, res) => {
    res.status(200).json({
        message: "get is Successfull"
    });
});
/**********************Login Routes*******************************/
app.post("/api/v1/signup", async (req, res) => {
    const { username, email, password } = req.body;
    const userRules = z.object({
        username: z.string().min(3).max(12),
        email: z.email(),
        password: z.string().min(4).max(15)
    });
    const parsedData = userRules.safeParse({ username, email, password });
    if (!parsedData.success) {
        return res.status(404).json({
            message: "Input Validation Failed, Please check the Input Details.",
            error: parsedData.error
        });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await UserModel.create({
        username,
        email,
        password: hashedPassword,
    });
    res.status(200).json({
        message: "User created Successfully.",
        result: newUser,
    });
});
app.post("/api/v1/signin", async (req, res) => {
    const { username, password } = req.body;
    const existingUser = await UserModel.findOne({ username });
    if (!existingUser) {
        return res.status(404).json({
            message: `User never existed. please register.`
        });
    }
    const isPasswordValid = await bcrypt.compare(password, existingUser.password);
    if (isPasswordValid) {
        const secret_key = process.env.SECRET_CODE;
        const token = jwt.sign({ id: existingUser._id }, secret_key);
        res.status(200).json({
            message: "user logged in successfully.",
            token: token,
        });
    }
    else {
        res.status(404).json({
            message: "password not correct."
        });
    }
});
/**********************Content Routes*******************************/
//Read Route
app.get("/api/v1/content", (req, res) => {
});
// Adding the post
app.post("/api/v1/content", (req, res) => {
});
// Deleting the post
app.delete("/api/v1/content", (req, res) => {
});
/**********************Link Routes*******************************/
app.get('/api/v1/brain/share', (req, res) => {
});
app.post('/api/v1/brain/:sharelink', (req, res) => {
});
async function connection() {
    const URL = process.env.MONGO_URI;
    if (!URL) {
        console.log("Mongoose url is not given correctly.");
        process.exit(1);
    }
    await mongoose.connect(URL);
    console.log("Connected to the MongoDB.");
    app.listen(3000, () => {
        console.log("Server is running on the http://localhost:3000");
    });
}
connection();
//# sourceMappingURL=index.js.map