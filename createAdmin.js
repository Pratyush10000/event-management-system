const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
require("dotenv").config();

const User = require("./models/User");

mongoose.connect(process.env.MONGO_URI)
.then(async () => {

   const hashedPassword = await bcrypt.hash("123", 10);

   await User.create({
      name: "Admin",
      email: "admin@gmail.com",
      password: hashedPassword,
      role: "admin",
      isActive: true
   });

   console.log("Admin created successfully");
   process.exit();
})
.catch(err => console.error(err));