const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({

   userId:{
      type: mongoose.Schema.Types.ObjectId,
      ref:"User",
      required:true
   },

   productId:{
      type: mongoose.Schema.Types.ObjectId,
      ref:"Product",
      required:true
   },

   quantity:{
      type:Number,
      default:1
   },

   totalAmount:Number,

   paymentMethod:String,

   status:{
      type:String,
      default:"Received"
   }

});

module.exports = mongoose.model("Order", orderSchema);