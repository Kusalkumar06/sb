import bcrypt from 'bcrypt';
import express from "express"
import type { Request,Response } from "express"
import z from "zod"
import "dotenv/config"
import mongoose from 'mongoose';
import { UserModel,ContentModal } from './db.js';
import jwt from "jsonwebtoken"
import { SECRET_CODE } from './config.js';
import { authenticate } from './middleware.js';


const app = express()
app.use(express.json())

app.get('/', (req:Request,res:Response) => {
    res.status(200).json({
        message:"get is Successfull"
    })
})

/**********************Login Routes*******************************/

app.post("/api/v1/signup",async(req:Request,res:Response) => {
    const {username,email,password} = req.body;
    const userRules = z.object({
        username: z.string().min(3).max(12),
        email: z.email(),
        password: z.string().min(4).max(15)
    })

    const parsedData = userRules.safeParse({username,email,password})

    if (!parsedData.success){
        return res.status(404).json({
            message: "Input Validation Failed, Please check the Input Details.",
            error: parsedData.error
        })
    }

    const hashedPassword = await bcrypt.hash(password,10)

    const newUser = await UserModel.create({
        username,
        email,
        password: hashedPassword,
    })

    res.status(200).json({
        message: "User created Successfully.",
        result: newUser,
    })

});

app.post("/api/v1/signin",async(req:Request,res:Response) => {
    const {username,password} = req.body;
    const existingUser = await UserModel.findOne({username});
    if (!existingUser){
        return res.status(404).json({
            message:  `User never existed. please register.`
        })
    } 
    const isPasswordValid = await bcrypt.compare(password, existingUser.password)
    if (isPasswordValid){
        const secret_key = SECRET_CODE
        const token = jwt.sign({id: existingUser._id},secret_key as string)

        res.status(200).json({
            message: "user logged in successfully.",
            token: token,
        })
    } else {
        res.status(404).json({
            message: "Invalid Credintials."
        })
    }

})

/**********************Content Routes*******************************/
//Read Route

app.get("/api/v1/content",authenticate,async(req:Request,res:Response) => {
    //@ts-ignore
    const userId = req.userId;
    const content = await ContentModal.find({userId})

    res.json({
        content: content,
    })
});

// Adding the post
app.post("/api/v1/content",authenticate,async(req:Request,res:Response) => {
    const {link, type} = req.body;

    await ContentModal.create({
        link,
        type,
        //@ts-ignore
        tags: []
    });
    res.json({
        message: `Content Added.`
    })
});

// Deleting the post
app.delete("/api/v1/content/",authenticate, async(req:Request,res:Response) => {
    const contentId = req.body.contentId;
    await ContentModal.deleteMany({
        contentId,
        //@ts-ignore
        userId: req.userId,
    })
});

/**********************Link Routes*******************************/
app.get('/api/v1/brain/share',(req:Request,res:Response) => {

})

app.post('/api/v1/brain/:sharelink',(req:Request,res:Response) => {
    
})

async function connection() {
    const URL = process.env.MONGO_URI
    if (!URL){
        console.log("Mongoose url is not given correctly.")
        process.exit(1);
    }
    await mongoose.connect(URL)
    console.log("Connected to the MongoDB.")
    app.listen(3000,() => {
        console.log("Server is running on the http://localhost:3000")
    })
}

connection();