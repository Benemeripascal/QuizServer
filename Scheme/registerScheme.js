const mongoose = require("mongoose");
const scheme = mongoose.Schema;
const registerScheme = new scheme({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  password: {
    type: "string",
    required: true,
  },
  
},{ timestamps: true });
const Registerscheme = mongoose.model("Register", registerScheme);
module.exports = Registerscheme ;
