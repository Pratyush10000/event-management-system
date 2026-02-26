const User = require("../models/User");

module.exports = async (req, res, next) => {

   try {

      // 1️⃣ User must be logged in
      if (!req.session.user) {
         return res.redirect("/");
      }

      // 2️⃣ Fetch latest user from DB
      const user = await User.findById(req.session.user._id);

      // 3️⃣ If user not found or deactivated → logout
      if (!user || !user.isActive) {

         return req.session.destroy(() => {
            res.redirect("/");
         });

      }

      // 4️⃣ Everything ok → continue
      next();

   } catch (err) {
      console.error("Auth Middleware Error:", err);
      res.redirect("/");
   }
};