const router = require("express").Router();
const User = require("../models/User");
const bcrypt = require("bcrypt");


// ================= INDEX =================
router.get("/", (req,res)=>{
   res.render("auth/index");
});


// ================= LOGIN PAGE =================
router.get("/login/:role", (req,res)=>{
   res.render("auth/login", { role: req.params.role });
});


// ================= LOGIN =================
router.post("/login", async (req,res)=>{

   const { email, password, role } = req.body;

   if(!email || !password || !role){
      return res.render("auth/login", {
         role,
         error: "All fields required"
      });
   }

   try {

      const user = await User.findOne({ email, role });

      if(!user){
         return res.render("auth/login", {
            role,
            error: "Invalid login credentials"
         });
      }

      // 🔥 Compare hashed password
      const isMatch = await bcrypt.compare(password, user.password);

      if(!isMatch){
         return res.render("auth/login", {
            role,
            error: "Invalid login credentials"
         });
      }

      // 🔥 Block deactivated accounts
      if(!user.isActive){
         return res.render("auth/login", {
            role,
            error: "Account is deactivated. Contact admin."
         });
      }

      // Store minimal session info
      req.session.user = {
         _id: user._id,
         role: user.role,
         email: user.email
      };

      console.log("LOGIN:", email, role);

      // Redirect based on role
      if(user.role === "admin"){
         return res.redirect("/admin/dashboard");
      }

      if(user.role === "vendor"){
         return res.redirect("/vendor/dashboard");
      }

      if(user.role === "user"){
         return res.redirect("/user/dashboard");
      }

   } catch (err) {
      console.error(err);
      res.render("auth/login", {
         role,
         error: "Login error"
      });
   }

});


// ================= LOGOUT =================
router.get("/logout", (req,res)=>{
   req.session.destroy((err)=>{
      if(err){
         console.error(err);
      }
      res.redirect("/");
   });
});

module.exports = router;