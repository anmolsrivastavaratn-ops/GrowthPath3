import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import https from "https";
import "dotenv/config";
import { createClient } from '@supabase/supabase-js';

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  
  const httpsAgent = new https.Agent({
    rejectUnauthorized: false
  });
  
  const judge0Axios = axios.create({
    httpsAgent,
    timeout: 30000
  });

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
  const supabase = (supabaseUrl && supabaseKey) ? createClient(supabaseUrl, supabaseKey) : null;

  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;
  console.log(`Starting server in ${process.env.NODE_ENV || 'development'} mode...`);

  // Real-time Chat Logic
  const activeUsers = new Map<string, { userId: string, socketId: string, username?: string, profilePhoto?: string }>();

  const broadcastPresence = () => {
    const users = Array.from(activeUsers.values()).map(u => ({
      userId: u.userId,
      username: u.username,
      profilePhoto: u.profilePhoto
    }));
    io.emit("presence_update", users);
  };

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("register", (data: { userId: string, username?: string, profilePhoto?: string }) => {
      activeUsers.set(data.userId, { 
        userId: data.userId, 
        socketId: socket.id,
        username: data.username,
        profilePhoto: data.profilePhoto
      });
      console.log(`User ${data.userId} registered with socket ${socket.id}`);
      broadcastPresence();
    });

    socket.on("send_message", (data: { senderId: string, receiverId: string, content: string }) => {
      const receiver = activeUsers.get(data.receiverId);
      if (receiver) {
        io.to(receiver.socketId).emit("receive_message", data);
      }
    });

    socket.on("disconnect", () => {
      for (const [userId, user] of activeUsers.entries()) {
        if (user.socketId === socket.id) {
          activeUsers.delete(userId);
          broadcastPresence();
          break;
        }
      }
      console.log("User disconnected:", socket.id);
    });
  });

  // API Routes
  app.use(express.json());

  const JUDGE0_API_URL = 'https://ce.judge0.com';
  const languageIds: Record<string, number> = {
    'cpp': 54,
    'java': 62,
    'python': 71,
    'javascript': 63,
  };

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/judge0-status", async (req, res) => {
    try {
      const response = await judge0Axios.get(`${JUDGE0_API_URL}/about`);
      res.json({ status: "online", version: response.data.version });
    } catch (error: any) {
      res.status(503).json({ status: "offline", error: error.message });
    }
  });

  app.get("/api/download-zip", (req, res) => {
    const zipPath = path.join(process.cwd(), "project.zip");
    res.download(zipPath, "GrowthPath_Project.zip");
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    try {
      const vite = await createViteServer({
        server: { 
          middlewareMode: true,
          hmr: false // Disable HMR explicitly as per platform guidelines
        },
        appType: "spa",
      });
      app.use(vite.middlewares);
      console.log("Vite middleware loaded successfully");
    } catch (error) {
      console.error("Error creating Vite server:", error);
    }
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`\n🚀 Server is ready!`);
    console.log(`➜ Local:    http://localhost:${PORT}`);
    console.log(`➜ Network:  http://0.0.0.0:${PORT}\n`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
