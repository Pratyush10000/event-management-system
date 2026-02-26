const mongoose = require("mongoose");

const membershipSchema = new mongoose.Schema({

   membershipNo:{
      type:String,
      required:true,
      unique:true
   },

   userId:{
      type: mongoose.Schema.Types.ObjectId,
      ref:"User",
      required:true
   },

   duration:{
      type:String,
      required:true
   },

   startDate:{
      type:Date,
      default:Date.now
   },

   expiryDate:{
      type:Date,
      required:true
   },

   status:{
      type:String,
      default:"Active"
   }

});

module.exports = mongoose.model("Membership", membershipSchema);