import mongoose, { Schema } from "mongoose";

const RegisterSchema = new Schema({
  guild: { type: String, default: null },
  staff: { type: String, default: null },
  user: { type: String, default: null },
  gender: { type: String, default: null },
  name: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
  
});

export const registerDb = mongoose.model("register", RegisterSchema);
