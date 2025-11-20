import mongoose from "mongoose";

const shortUrlSchema = new mongoose.Schema({
  full: { type: String, required: true }, //
  short: { type: String, required: true, unique: true }, //
  clicks: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date },
  userSlug: { type: String, unique: true, sparse: true },
});

export default mongoose.model("ShortUrl", shortUrlSchema);
