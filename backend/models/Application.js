import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    status: {
      type: String,
      enum: ["Pending", "Accepted", "Rejected"],
      default: "Pending",
    },
    coverLetter: {
      type: String,
      default: "",
    },
    resumeSnapshot: {
      phone: String,
      address: String,
      education: String,
      skills: String,
      projects: String,
      experience: String,
    },
  },
  { timestamps: true }
);

const Application = mongoose.models.Application || mongoose.model("Application", applicationSchema);
export default Application;
