import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import authRoutes from "./routes/authRoutes.js";
import messageRoutes from './routes/messageRoutes.js';
import conversationRoutes from './routes/conversationRoutes.js';
import Message from './models/Message.js';

const app=express();
dotenv.config();
app.use(cors());

const httpServer = createServer(app);

const io = new Server(httpServer,{
    cors: {
        origin: 'https://whatsapp-frontend-b1g1.onrender.com',
        methods: ["GET", "POST"],
        credentials: true
    }
});

let users=[];

const addUser=(userId,socketId)=>{
    !users.some((user)=>user.userId === userId) && users.push({userId,socketId});
}

const removeUser=(socketId)=>{
    users=users.filter((user)=>user.socketId !== socketId);
}

const getUser=(userId)=>{
    return users.find((user)=>user.userId === userId);
}

io.on("connection",(socket)=>{

    socket.on("addUser",(userId)=>{
        addUser(userId,socket.id);
        io.emit("getUsers",users);
    })

    socket.on("sendMessage", async ({ senderId, receiverId, conversationId, text, status })=>{
        try{
            const newMessage = new Message({
                conversationId,
                sender: senderId,
                text,
                status
            });
            const savedMessage = await newMessage.save();

            const user =getUser(receiverId);
            if (user) {
                io.to(user.socketId).emit("getMessage", savedMessage);
            }
        }
        catch(err){
            console.error(err);
        }

        io.to(socket.id).emit("messageStatusUpdate", {
            receiverId,
            text,
            status: "sent"
        });
    });

    socket.on("readMessage", ({ messageId, senderId }) => {
        const sender = getUser(senderId);
        if (sender) {
            io.to(sender.socketId).emit("messageStatusUpdate", {
                messageId,
                status: "read"
            });
        }
    });

    socket.on("disconnect",()=>{
        removeUser(socket.id);
        io.emit("getUsers",users);
    })
})

const connect = async ()=>{
    try{
        await mongoose.connect(process.env.MONGO);
        console.log("Connected to MongoDB");
    }
    catch(error){
        throw error;
    }
}

app.use(cors({
    origin:'https://whatsapp-frontend-b1g1.onrender.com',
    methods:["GET", "PUT", "POST", "DELETE"],
    allowedHeaders: ['Content-Type', 'Access-Control-Allow-Credentials','Authorization'],
    credentials: true,
    preflightContinue:false,
}));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/conversations',conversationRoutes);

httpServer.listen(9000, () => {
    connect();
    console.log("Connected to backend + Socket.io running.");
});
