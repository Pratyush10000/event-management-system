const express = require("express");
const session = require("express-session");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

const app = express();

// ================= DB CONNECT =================
mongoose.connect(process.env.MONGO_URI)
.then(() => {
   console.log("MongoDB Atlas Connected");
})
.catch((err) => {
   console.error("MongoDB Error:", err.message);
   process.exit(1); // Stop server if DB fails
});

// ================= MIDDLEWARE =================
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// 🔐 Trust proxy (IMPORTANT for Render / production)
app.set("trust proxy", 1);

// 🔐 Session Configuration
app.use(session({
   secret: process.env.SESSION_SECRET,
   resave: false,
   saveUninitialized: false,
   cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // auto secure in production
      maxAge: 1000 * 60 * 60 // 1 hour
   }
}));

// ================= VIEW ENGINE =================
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ================= STATIC FILES =================
app.use(express.static(path.join(__dirname, "public")));

// ================= ROUTES =================
app.use("/", require("./routes/authRoutes"));
app.use("/admin", require("./routes/adminRoutes"));
app.use("/vendor", require("./routes/vendorRoutes"));
app.use("/user", require("./routes/userRoutes"));

// ================= 404 HANDLER =================
app.use((req, res) => {
   res.status(404).render("404");
});

// ================= GLOBAL ERROR HANDLER =================
app.use((err, req, res, next) => {
   console.error("Server Error:", err.stack);
   res.status(500).render("404"); // you can create 500.ejs later
});

// ================= SERVER =================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
   console.log(`Server running on port ${PORT}`);
});