import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, maxlength: 80 },
    place: { type: String, required: true, maxlength: 80 },
    placeKey: { type: String, required: true, index: true },
    count: { type: Number, required: true, min: 1, max: 50 },
    // left out entirely when empty, so the unique index ignores it
    phone: { type: String, unique: true, sparse: true },
    transport: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default mongoose.model('Registration', schema);
