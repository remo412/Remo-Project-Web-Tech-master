const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    enrollmentNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    course: {
      type: String,
      required: true,
      trim: true
    },
    grade: {
      type: String,
      required: true,
      enum: ['A', 'B', 'C', 'D', 'F', 'Incomplete'],
      default: 'Incomplete'
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

module.exports = mongoose.model('Student', studentSchema);
