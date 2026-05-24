import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema({
  propertyId: { type: String, unique: true, default: () => new mongoose.Types.ObjectId().toHexString() },
  title: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  location: {
    address: String,
    city: String,
    state: String,
    country: String,
    coordinates: {
      lat: Number,
      lng: Number,
    }
  },
  interiorFeatures: [
    {
      roomName: String,
      dimensions: {
        length: Number,
        width: Number,
        unit: { type: String, default: 'ft' }
      },
      flooringType: String,
      notes: String
    }
  ],
  images: [
    {
      url: String,
      caption: String
    }
  ],
  availability: { type: String, enum: ['available', 'unavailable', 'pending'], default: 'available' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

export default mongoose.model('Property', propertySchema);
