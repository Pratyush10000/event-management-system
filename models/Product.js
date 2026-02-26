const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({

   vendorId:{
      type: mongoose.Schema.Types.ObjectId,
      ref:"User",
      required:true
   },

   name:{
      type:String,
      required:true
   },

   price:{
      type:Number,
      required:true
   },

   image:String,

   status:{
      type:String,
      default:"Received"
   }

});

module.exports = mongoose.model("Product", productSchema);