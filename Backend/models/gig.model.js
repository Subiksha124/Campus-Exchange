import mongoose from 'mongoose';

const gigSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  desc: {
    type: String,
    required: true,
  },
  totalStars: {
    type: Number,
    default: 0,
  },
  starNumber: {
    type: Number,
    default: 0,
  },
  // Average rating derived from totalStars / starNumber
  avgRating: {
    type: Number,
    default: 0,
  },
  cat: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  cover: {
    type: String,
    required: false,
    default: "",
  },
  images: {
    type: [String],
    required: false,
  },
  shortTitle: {
    type: String,
    required: true,
  },
  shortDesc: {
    type: String,
    required: true,
  },
  deliveryTime: {
    type: Number,
    default: 1,
  },
  revisionNumber: {
    type: Number,
    default: 0,
  },
  features: {
    type: [String],
    required: false,
  },
  campus: {
    type: String,
    required: false,
    trim: true,
  },
  deliveryType: {
    type: String,
    enum: ["online", "in-person", "both"],
    default: "online",
  },
  sales: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

const Gig = mongoose.model('Gig', gigSchema);
export default Gig;
