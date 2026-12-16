import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import {z} from "zod/v4";
import {db} from "./src/prisma/db"

const app = express();
app.use(cors());
app.use(express.json());

const JWT_secret = process.env.JWT_SECRET || "your-secret-key";

function getUserId(req: express.Request): string | null{
    const auth = req.headers.authorization;
    if(!auth?.startsWith("Bearer ")) return null;
    try{
        const payload = jwt.verify(auth.slice(7), JWT_secret) as {userId: string};
        return payload.userId;
    } catch {
        return null;
    }
}

// Validation Schemas
// Signup Validation 

const signupSchema = z.object({
    username: z.string().min(3),
    password: z.string().min(6),
    gender: z.enum(["Male", "Female", "Other"]),
    channelName: z.string().min(1)
})

//Signin validation 
const signinSchema = z.object({
    username: z.string(),
    password: z.string()
})

//Upload validation 
const uploadSchema = z.object({
    videoUrl: z.url(),
    thumbnail: z.url(),
})

// Auth
//Signup
app.post("/api/v1/signup", async (req, res) => {
    //body validation
    const parsed = signupSchema.safeParse(req.body);
    if(!parsed.success) {
        return res.status(400).json({
        error: parsed.error.message
    })}
    //check user already exists
    const {username, password, gender, channelName} = parsed.data;

    const existingUser = await db.orm.public.User
    .where({username})
    .first();

    if(existingUser) return res.status(409).json({
        error:"Username already taken"
    })
    //create user
    const hashedPassword = await bcrypt.hash(password,10);
    const user = await db.orm.public.User.create({
        username, 
        password,
        gender,
        channelName
    })
})

//signin 
app.post("/api/v1/signin", async(req, res) => {
    //check validation 
    const parsed = signinSchema.safeParse(req.body);
    if(!parsed.success) return res.status(400).json({
        error: parsed.error.message
    })
    //check user exists
   const { username, password } = parsed.data;

// Fetch user from database
const existingUser = await db.orm.public.User
    .where({ username })
    .first();

if (!existingUser) {
    return res.status(401).json({
        error: "Invalid credentials"
    });
}

// Compare entered password with hashed password
const valid = await bcrypt.compare(password, existingUser.password);

if (!valid) {
    return res.status(401).json({
        error: "Invalid credentials"
    });
}

// Generate JWT
const token = jwt.sign(
    { userId: existingUser.id },
    JWT_secret,
    { expiresIn: "1h" }
);

return res.status(200).json({
    token,
    userId: existingUser.id
});

})

//Videos
//Fetch all videos
app.get("/api/v1/videos", async (_req, res) => {
   const videos = await db.orm.public.Upload
   .include("user", (user) => 
    user.select("id", "channelName", "profilePicture")
)
.orderBy((upload) => upload.createdAt.desc())
.all();

   res.status(200).json({
    videos
   })
})

//Fetch one video
app.get("/api/v1/videos/:id", async(req, res) =>{
    const video = await db.orm.public.Upload
    .include("user", (user) => 
        user.select("id", "channelName", "profilePicture", "subscriberCount")
    )
    .where({id: req.params.id})
    .first();

    if(!video) return res.status(404).json({
        error:" Video not found"
    })

    res.json({video})
})

//Upload video
app.post("/api/v1/videos", async(req, res) => {
    const userId = getUserId(req);
    if(!userId) return res.status(401).json({
        error:"Unauthorized"
    })

    const parsed = uploadSchema.safeParse(req.body);
    if(!parsed.success) return res.status(400).json({
        error:parsed.error.message
    })

    //create video
    const video  = db.orm.public.Upload
                    .create({...parsed.data, userId})
    
    res.status(401).json({
        message:"Video successfully created",
        video
    })
})

//delete video 
app.delete("/api/v1/videos/:id", async (req, res)=> {
    const userId = getUserId(req);
    if(!userId) return res.status(401).json({
        error:"Unauthorized"
    });

    const video = await db.orm.public.Upload
                    .where({id: req.params.id})
                    .first();
    
    if(!video) return res.status(404).json({
        error:"Video not found"
    });
    if(video.userId !== userId) return res.status(403).json({
        error:"Forbidden"
    })        
    
    await db.orm.public.Upload
            .where({id: req.params.id})
            .delete();
    
    res.json({
        message:"deleted"
    })
})

app.listen(3000, ()=>{
    console.log("Server running on http://localhost:3000");
})