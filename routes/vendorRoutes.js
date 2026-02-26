const router = require("express").Router();

const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");

const Product = require("../models/Product");
const Order = require("../models/Order");   // ✅ Only declared once

// ================= DASHBOARD =================
router.get("/dashboard", auth, role("vendor"), (req,res)=>{
   res.render("vendor/dashboard");
});

// ================= ADD ITEM PAGE =================
router.get("/add-item", auth, role("vendor"), (req,res)=>{
   res.render("vendor/add-item");
});

// ================= ADD ITEM (SAVE TO DB) =================
router.post("/add-item", auth, role("vendor"), async(req,res)=>{

   const { name, price, image } = req.body;

   if(!name || !price){
      return res.send("All fields required");
   }

   await Product.create({
      vendorId: req.session.user._id,
      name,
      price,
      image
   });

   res.redirect("/vendor/dashboard");
});

// ================= VENDOR ORDERS PAGE =================
router.get("/orders", auth, role("vendor"), async (req,res)=>{

   try {

      const vendorId = req.session.user._id;

      // 1️⃣ Get products created by this vendor
      const products = await Product.find({ vendorId });

      const productIds = products.map(p => p._id);

      // 2️⃣ Get only orders of those products
      const orders = await Order.find({
         productId: { $in: productIds }
      })
      .populate("userId")
      .populate("productId");

      res.render("vendor/orders", { orders });

   } catch (err) {
      console.error(err);
      res.send("Error loading vendor orders");
   }
});

// ================= UPDATE ORDER STATUS =================
router.post("/orders/update/:orderId", auth, role("vendor"), async (req,res)=>{

   const { status } = req.body;

   try {

      await Order.findByIdAndUpdate(
         req.params.orderId,
         { status }
      );

      res.redirect("/vendor/orders");

   } catch (err) {
      console.error(err);
      res.send("Error updating order status");
   }
});

module.exports = router;