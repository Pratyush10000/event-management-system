const router = require("express").Router();
const bcrypt = require("bcrypt");

const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");

const User = require("../models/User");
const Vendor = require("../models/Vendor");
const Membership = require("../models/Membership");
const Order = require("../models/Order");
const Product = require("../models/Product");


// =====================================================
// ================= DASHBOARD =========================
// =====================================================
router.get("/dashboard", auth, role("admin"), (req,res)=>{
   res.render("admin/dashboard");
});


// =====================================================
// ================= MAINTENANCE MENU ==================
// =====================================================
router.get("/maintenance", auth, role("admin"), (req,res)=>{
   res.render("admin/maintenance-menu");
});


// =====================================================
// ================= MAINTAIN USER =====================
// =====================================================
router.get("/maintain-user", auth, role("admin"), async (req,res)=>{
   const users = await User.find({ role:"user" });
   res.render("admin/maintain-user",{ users });
});

router.post("/maintain-user", auth, role("admin"), async (req,res)=>{

   const { name,email,password } = req.body;

   if(!name || !email || !password){
      return res.send("All fields required");
   }

   const existing = await User.findOne({ email });
   if(existing){
      return res.send("User already exists");
   }

   const hashedPassword = await bcrypt.hash(password,10);

   await User.create({
      name,
      email,
      password: hashedPassword,
      role:"user",
      isActive:true
   });

   res.redirect("/admin/maintain-user");
});

router.post("/maintain-user/update", auth, role("admin"), async (req,res)=>{

   const { userId,name,email,password } = req.body;

   if(!userId){
      return res.send("User selection required");
   }

   const user = await User.findById(userId);
   if(!user){
      return res.send("User not found");
   }

   if(name) user.name = name;
   if(email) user.email = email;

   if(password){
      user.password = await bcrypt.hash(password,10);
   }

   await user.save();
   res.redirect("/admin/maintain-user");
});

router.post("/user/deactivate/:userId", auth, role("admin"), async (req,res)=>{
   await User.findByIdAndUpdate(req.params.userId,{ isActive:false });
   res.redirect("/admin/maintain-user");
});

router.post("/user/activate/:userId", auth, role("admin"), async (req,res)=>{
   await User.findByIdAndUpdate(req.params.userId,{ isActive:true });
   res.redirect("/admin/maintain-user");
});


// =====================================================
// ================= MAINTAIN VENDOR ===================
// =====================================================
router.get("/maintain-vendor", auth, role("admin"), async (req,res)=>{
   const vendors = await Vendor.find();
   res.render("admin/maintain-vendor",{ vendors });
});

router.post("/maintain-vendor/add", auth, role("admin"), async (req,res)=>{

   const { name,email,password,category,contact } = req.body;

   if(!name || !email || !password || !category || !contact){
      return res.send("All fields required");
   }

   const existing = await Vendor.findOne({ email });
   if(existing){
      return res.send("Vendor already exists");
   }

   const hashedPassword = await bcrypt.hash(password,10);

   await Vendor.create({
      name,
      email,
      password: hashedPassword,
      category,
      contact,
      isActive:true
   });

   await User.create({
      name,
      email,
      password: hashedPassword,
      role:"vendor",
      isActive:true
   });

   res.redirect("/admin/maintain-vendor");
});

router.post("/maintain-vendor/update", auth, role("admin"), async (req,res)=>{

   const { vendorId,name,email,category,contact,password } = req.body;

   const vendor = await Vendor.findById(vendorId);
   if(!vendor){
      return res.send("Vendor not found");
   }

   const oldEmail = vendor.email;

   if(name) vendor.name = name;
   if(email) vendor.email = email;
   if(category) vendor.category = category;
   if(contact) vendor.contact = contact;

   if(password){
      const hashedPassword = await bcrypt.hash(password,10);
      vendor.password = hashedPassword;
      await User.updateOne({ email: oldEmail },{ password: hashedPassword });
   }

   await vendor.save();

   await User.updateOne(
      { email: oldEmail },
      { 
         ...(name && { name }),
         ...(email && { email })
      }
   );

   res.redirect("/admin/maintain-vendor");
});


// =====================================================
// ============ ACTIVATE / DEACTIVATE VENDOR ==========
// =====================================================
router.post("/vendor/deactivate/:vendorId", auth, role("admin"), async (req,res)=>{

   const vendor = await Vendor.findById(req.params.vendorId);
   if(!vendor){
      return res.send("Vendor not found");
   }

   vendor.isActive = false;
   await vendor.save();

   await User.updateOne({ email: vendor.email },{ isActive:false });

   // Cancel pending orders
   const products = await Product.find({ vendorId: vendor._id });
   const productIds = products.map(p=>p._id);

   await Order.updateMany(
      {
         productId:{ $in:productIds },
         status:{ $in:["Received","Preparing"] }
      },
      { $set:{ status:"Cancelled (Vendor Deactivated)" } }
   );

   res.redirect("/admin/maintain-vendor");
});

router.post("/vendor/activate/:vendorId", auth, role("admin"), async (req,res)=>{

   const vendor = await Vendor.findById(req.params.vendorId);
   if(!vendor){
      return res.send("Vendor not found");
   }

   vendor.isActive = true;
   await vendor.save();

   await User.updateOne({ email: vendor.email },{ isActive:true });

   res.redirect("/admin/maintain-vendor");
});


// =====================================================
// ================= MEMBERSHIP ADD ====================
// =====================================================
router.get("/membership/add", auth, role("admin"), async (req,res)=>{
   const users = await User.find({ role:"user" });
   res.render("admin/add-membership",{ users });
});

router.post("/membership/add", auth, role("admin"), async (req,res)=>{

   const { membershipNo,userId,duration } = req.body;

   if(!membershipNo || !userId || !duration){
      return res.send("All fields required");
   }

   const existing = await Membership.findOne({ membershipNo });
   if(existing){
      return res.send("Membership number already exists");
   }

   let months = 6;
   if(duration==="1 year") months=12;
   if(duration==="2 years") months=24;

   const startDate = new Date();
   const expiryDate = new Date();
   expiryDate.setMonth(expiryDate.getMonth()+months);

   await Membership.create({
      membershipNo,
      userId,
      duration,
      startDate,
      expiryDate,
      status:"Active"
   });

   res.redirect("/admin/maintenance");
});


// =====================================================
// ================= MEMBERSHIP UPDATE =================
// =====================================================
router.get("/membership/update", auth, role("admin"), (req,res)=>{
   res.render("admin/update-membership",{ membership:null, message:null });
});

router.post("/membership/search", auth, role("admin"), async (req,res)=>{

   const { membershipNo } = req.body;

   if(!membershipNo){
      return res.render("admin/update-membership",{ membership:null, message:"Membership Number required" });
   }

   const membership = await Membership.findOne({ membershipNo });

   if(!membership){
      return res.render("admin/update-membership",{ membership:null, message:"Membership not found" });
   }

   res.render("admin/update-membership",{ membership, message:null });
});

router.post("/membership/update", auth, role("admin"), async (req,res)=>{

   const { membershipNo, action } = req.body;

   const membership = await Membership.findOne({ membershipNo });
   if(!membership){
      return res.render("admin/update-membership",{ membership:null, message:"Membership not found" });
   }

   if(action==="cancel"){
      membership.status="Cancelled";
   }
   else{
      const today = new Date();

      if(membership.expiryDate < today){
         membership.startDate = today;
         membership.expiryDate = new Date(today);
      }

      membership.expiryDate.setMonth(membership.expiryDate.getMonth()+6);
      membership.status="Active";
   }

   await membership.save();

   res.render("admin/update-membership",{ membership, message:"Membership updated successfully" });
});


// =====================================================
// ================= REPORTS ===========================
// =====================================================
router.get("/reports", auth, role("admin"), (req,res)=>{
   res.render("admin/reports");
});

router.get("/reports/users", auth, role("admin"), async (req,res)=>{
   const users = await User.find({ role:"user" });
   res.render("admin/users-report",{ users });
});

router.get("/reports/vendors", auth, role("admin"), async (req,res)=>{
   const vendors = await Vendor.find();
   res.render("admin/vendors-report",{ vendors });
});

router.get("/reports/memberships", auth, role("admin"), async (req,res)=>{
   const memberships = await Membership.find();
   res.render("admin/membership-report",{ memberships });
});

router.get("/reports/orders", auth, role("admin"), async (req,res)=>{
   const orders = await Order.find()
      .populate("userId")
      .populate("productId");

   res.render("admin/orders-report",{ orders });
});

module.exports = router;