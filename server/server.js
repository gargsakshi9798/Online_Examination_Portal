const express         = require("express");
const cors            = require("cors");
const helmet          = require("helmet");

const dotenv          = require("dotenv");
const http            = require("http");
const { Server }      = require("socket.io");
const connectDB       = require("./config/db");
const User            = require("./models/User");

dotenv.config();

const app    = express();
const server = http.createServer(app);

// ── Socket.io setup ──────────────────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Track active exam sessions: studentSocketId → { studentId, studentName, username }
const activeSessions = new Map();
// Track admin sockets
const adminSockets   = new Set();

io.on("connection", (socket) => {
  console.log(`[WS] Connected: ${socket.id}`);

  // ── Student joins exam ────────────────────────────────────────────────────
  socket.on("student:join", ({ studentId, studentName, username }) => {
    activeSessions.set(socket.id, { studentId, studentName, username, socketId: socket.id });
    socket.join("exam-room");

    console.log(`[WS] Student joined: ${username} (${socket.id})`);

    // Notify all admins a new student is live
    io.to("admin-room").emit("admin:student-joined", {
      socketId:    socket.id,
      studentId,
      studentName,
      username,
    });
  });

  // ── Admin joins monitor room ──────────────────────────────────────────────
  socket.on("admin:join", () => {
    adminSockets.add(socket.id);
    socket.join("admin-room");

    console.log(`[WS] Admin joined: ${socket.id}`);

    // Send list of currently active students to this admin
    const current = Array.from(activeSessions.values());
    socket.emit("admin:current-students", current);

    // Tell all active students that a new admin joined so they re-send offers
    io.to("exam-room").emit("admin:join-notify", { adminSocketId: socket.id });
  });

  // ── WebRTC Signaling ──────────────────────────────────────────────────────
  // Student → Admin: SDP offer
  socket.on("webrtc:offer", ({ targetAdminId, offer, studentId, studentName, username }) => {
    io.to(targetAdminId).emit("webrtc:offer", {
      fromSocketId: socket.id,
      studentId,
      studentName,
      username,
      offer,
    });
  });

  // Broadcast offer to ALL admins (used when admin wasn't connected yet)
  socket.on("webrtc:offer-broadcast", ({ offer, studentId, studentName, username }) => {
    io.to("admin-room").emit("webrtc:offer", {
      fromSocketId: socket.id,
      studentId,
      studentName,
      username,
      offer,
    });
  });

  // Admin → Student: SDP answer
  socket.on("webrtc:answer", ({ targetSocketId, answer }) => {
    io.to(targetSocketId).emit("webrtc:answer", { answer, fromAdminId: socket.id });
  });

  // ICE candidates (bidirectional)
  socket.on("webrtc:ice-candidate", ({ targetSocketId, candidate }) => {
    io.to(targetSocketId).emit("webrtc:ice-candidate", { candidate, fromSocketId: socket.id });
  });

  // ── Student camera status ─────────────────────────────────────────────────
  socket.on("student:camera-status", ({ hasCamera, studentId, username }) => {
    io.to("admin-room").emit("admin:camera-status-update", {
      socketId: socket.id,
      studentId,
      username,
      hasCamera,
    });
  });

  // ── Disconnect ────────────────────────────────────────────────────────────
  socket.on("disconnect", () => {
    if (activeSessions.has(socket.id)) {
      const info = activeSessions.get(socket.id);
      activeSessions.delete(socket.id);
      io.to("admin-room").emit("admin:student-left", { socketId: socket.id, ...info });
      console.log(`[WS] Student disconnected: ${info.username}`);
    }
    if (adminSockets.has(socket.id)) {
      adminSockets.delete(socket.id);
      console.log(`[WS] Admin disconnected: ${socket.id}`);
    }
  });
});

// ── Express Middleware ───────────────────────────────────────────────────────

// Security headers
app.use(helmet());

// CORS — only allow the frontend origin
app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
}));

// ── Parse JSON body FIRST (before sanitization) ───────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ── Strip MongoDB operator injection ($, .) from req.body and req.params ──────
// This runs AFTER body parsing so req.body exists.
// express-mongo-sanitize is incompatible with Express v5 (req.query is getter-only),
// so we use a lightweight inline sanitizer instead.
const stripMongoOperators = (obj) => {
  if (!obj || typeof obj !== "object") return;
  for (const key of Object.keys(obj)) {
    if (key.startsWith("$") || key.includes(".")) {
      delete obj[key];
    } else if (typeof obj[key] === "object") {
      stripMongoOperators(obj[key]);
    }
  }
};
app.use((req, _res, next) => {
  stripMongoOperators(req.body);
  stripMongoOperators(req.params);
  next();
});

// Routes
app.use("/api/auth",          require("./routes/authRoutes"));
app.use("/api/admin",         require("./routes/adminRoutes"));
app.use("/api/student",       require("./routes/studentRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));

app.get("/", (req, res) => {
  res.send("Server is running successfully...");
});

// ── Seed default admin ───────────────────────────────────────────────────────
const createDefaultAdmin = async () => {
  try {
    const existingAdmin = await User.findOne({ username: process.env.ADMIN_USERNAME });
    if (!existingAdmin) {
      await User.create({
        username: process.env.ADMIN_USERNAME,
        dob:      new Date(process.env.ADMIN_DOB),
        role:     "admin",
        name:     "Super Admin",
        email:    "admin@gmail.com",
        mobile:   "9999999999",
        address:  "Pune",
        college:  "WisdomQuantums",
        course:   "Admin",
        branch:   "Management",
      });
      console.log("Default Admin Created Successfully");
    } else {
      console.log("Admin already exists");
    }
  } catch (error) {
    console.log(error);
  }
};

// ── Start ────────────────────────────────────────────────────────────────────
const startServer = async () => {
  try {
    await connectDB();
    await createDefaultAdmin();

    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Socket.io ready`);
    });
  } catch (error) {
    console.log(error);
  }
};

startServer();
