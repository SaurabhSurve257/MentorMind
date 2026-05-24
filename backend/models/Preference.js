import mongoose from 'mongoose';

const preferenceSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  preferredLocation: [String],
  budgetRange: {
    min: { type: Number, default: 0 },
    max: { type: Number, default: 0 }
  },
  interiorPreferences: [
    {
      flooringType: String,
      minRooms: Number,
      maxRooms: Number,
      otherPreferences: String
    }
  ],
  notes: String,
}, { timestamps: true });

export default mongoose.model('Preference', preferenceSchema);
