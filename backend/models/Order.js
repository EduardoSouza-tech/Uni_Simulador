const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: true
  },
  customerEmail: {
    type: String,
    required: true
  },
  customerPhone: {
    type: String
  },
  shirtModel: {
    type: String,
    required: true
  },
  colors: {
    primary: { type: String, default: '#FFFFFF' },
    secondary: { type: String, default: '#000000' },
    accent: { type: String, default: '#FF0000' }
  },
  customText: {
    name: { type: String, default: '' },
    number: { type: String, default: '' }
  },
  logoUrl: {
    type: String,
    default: ''
  },
  designData: {
    type: String, // JSON stringified do canvas
    required: true
  },
  previewImage: {
    type: String, // Base64 da imagem de preview
    required: true
  },
  quantity: {
    type: Number,
    default: 1,
    min: 1
  },
  size: {
    type: String,
    enum: ['PP', 'P', 'M', 'G', 'GG', 'XG'],
    default: 'M'
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'cancelled'],
    default: 'pending'
  },
  totalPrice: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Order', orderSchema);
