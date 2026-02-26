const router = require("express").Router();

const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");

const Product = require("../models/Product");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Vendor = require("../models/Vendor");
const User = require("../models/User");


// =====================================================
// ================= USER DASHBOARD ====================
// =====================================================
router.get("/dashboard", auth, role("user"), (req,res)=>{
   res.render("user/dashboard");
});


// =====================================================
// ================= VIEW ACTIVE VENDORS ===============
// =====================================================
router.get("/vendors", auth, role("user"), async (req,res)=>{
   try {

      const vendors = await Vendor.find({ isActive: true });

      res.render("user/vendors", { vendors });

   } catch (err) {
      console.error(err);
      res.render("404");
   }
});


// =====================================================
// ================= PRODUCTS BY VENDOR ================
// =====================================================
router.get("/products/:vendorId", auth, role("user"), async (req,res)=>{

   try {

      const vendor = await Vendor.findById(req.params.vendorId);

      if(!vendor || !vendor.isActive){
         return res.render("404");
      }

      const userVendor = await User.findOne({ 
         email: vendor.email, 
         role: "vendor" 
      });

      if(!userVendor){
         return res.render("404");
      }

      // ✅ Store selected vendor in session
      req.session.selectedVendor = vendor._id;

      const products = await Product.find({ 
         vendorId: userVendor._id 
      });

      res.render("user/products", { products });

   } catch (err) {
      console.error(err);
      res.render("404");
   }
});


// =====================================================
// ================= ADD TO CART =======================
// =====================================================
router.post("/add-to-cart/:productId", auth, role("user"), async(req,res)=>{

   try {

      let quantity = parseInt(req.body.quantity);

      if(isNaN(quantity) || quantity < 1){
         quantity = 1;
      }

      if(quantity > 100){
         quantity = 100;
      }

      const existing = await Cart.findOne({
         userId: req.session.user._id,
         productId: req.params.productId
      });

      if(existing){
         existing.quantity += quantity;

         if(existing.quantity > 100){
            existing.quantity = 100;
         }

         await existing.save();
      } else {
         await Cart.create({
            userId: req.session.user._id,
            productId: req.params.productId,
            quantity: quantity
         });
      }

      res.redirect("/user/cart");

   } catch (err) {
      console.error(err);
      res.render("404");
   }
});


// =====================================================
// ================= UPDATE CART =======================
// =====================================================
router.post("/update-cart/:cartId", auth, role("user"), async(req,res)=>{

   try {

      let quantity = parseInt(req.body.quantity);

      if(isNaN(quantity) || quantity < 1){
         quantity = 1;
      }

      if(quantity > 100){
         quantity = 100;
      }

      await Cart.findByIdAndUpdate(req.params.cartId, { quantity });

      res.redirect("/user/cart");

   } catch (err) {
      console.error(err);
      res.render("404");
   }
});


// =====================================================
// ================= CART PAGE =========================
// =====================================================
router.get("/cart", auth, role("user"), async(req,res)=>{

   try {

      const cartItems = await Cart.find({
         userId:req.session.user._id
      }).populate("productId");

      res.render("user/cart",{
         cartItems,
         selectedVendor: req.session.selectedVendor
      });

   } catch (err) {
      console.error(err);
      res.render("404");
   }
});


// =====================================================
// ================= REMOVE CART ITEM ==================
// =====================================================
router.post("/remove-cart/:id", auth, role("user"), async(req,res)=>{

   try {

      await Cart.findByIdAndDelete(req.params.id);

      res.redirect("/user/cart");

   } catch (err) {
      console.error(err);
      res.render("404");
   }
});


// =====================================================
// ================= CHECKOUT PAGE =====================
// =====================================================
router.get("/checkout", auth, role("user"), async(req,res)=>{

   try {

      const cartItems = await Cart.find({
         userId:req.session.user._id
      }).populate("productId");

      res.render("user/checkout",{cartItems});

   } catch (err) {
      console.error(err);
      res.render("404");
   }
});


// =====================================================
// ================= PLACE ORDER =======================
// =====================================================
router.post("/checkout", auth, role("user"), async(req,res)=>{

   try {

      const cartItems = await Cart.find({
         userId:req.session.user._id
      }).populate("productId");

      for(const item of cartItems){

         await Order.create({
            userId:req.session.user._id,
            productId:item.productId._id,
            quantity:item.quantity,
            totalAmount:item.productId.price * item.quantity,
            paymentMethod:req.body.payment,
            status:"Received"
         });
      }

      await Cart.deleteMany({
         userId:req.session.user._id
      });

      res.redirect("/user/success");

   } catch (err) {
      console.error(err);
      res.render("404");
   }
});


// =====================================================
// ================= SUCCESS PAGE ======================
// =====================================================
router.get("/success", auth, role("user"), (req,res)=>{
   res.render("user/success");
});


// =====================================================
// ================= ORDER STATUS ======================
// =====================================================
router.get("/order-status", auth, role("user"), async(req,res)=>{

   try {

      const orders = await Order.find({
         userId:req.session.user._id
      }).populate("productId");

      res.render("user/order-status",{orders});

   } catch (err) {
      console.error(err);
      res.render("404");
   }
});

module.exports = router;