import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  userType: {
    type: String,
    enum: ['jobseeker', 'employer'],
    required: true
  },
  // Common fields
  bio: {
    type: String,
    maxlength: 500
  },
  location: {
    city: String,
    state: String,
    country: String
  },
  
  // Job Seeker specific fields
  skills: [{
    type: String,
    trim: true
  }],
  experience: [{
    title: String,
    company: String,
    location: String,
    startDate: Date,
    endDate: Date,
    current: Boolean,
    description: String
  }],
  education: [{
    institution: String,
    degree: String,
    field: String,
    startDate: Date,
    endDate: Date,
    current: Boolean
  }],
  resume: {
    filename: String,
    path: String,
    uploadedAt: Date
  },
  portfolio: String,
  linkedIn: String,
  github: String,
  
  // Employer specific fields
  companyName: {
    type: String,
    trim: true
  },
  companySize: {
    type: String,
    enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+']
  },
  industry: {
    type: String,
    trim: true
  },
  companyWebsite: String,
  companyDescription: {
    type: String,
    maxlength: 1000
  },
  companyLogo: {
    filename: String,
    path: String,
    uploadedAt: Date
  },
  foundedYear: Number,
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt timestamp before saving
profileSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const Profile = mongoose.model('Profile', profileSchema);

export default Profile;