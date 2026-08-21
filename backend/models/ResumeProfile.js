import mongoose from "mongoose";

const resumeProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    phone: {
      type: String,
      default: "",
    },
    address: {
      type: String,
      default: "",
    },
    education: {
      type: String,
      default: "",
    },
    skills: {
      type: String,
      default: "",
    },
    projects: {
      type: String,
      default: "",
    },
    experience: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const ResumeProfile = mongoose.models.ResumeProfile || mongoose.model("ResumeProfile", resumeProfileSchema);
export default ResumeProfile;
