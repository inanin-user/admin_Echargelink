import mongoose, { Schema, models } from "mongoose";

const stakeholderTypeSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

stakeholderTypeSchema.index({ name: 1 }, { unique: true });

const StakeholderType = models.StakeholderType || mongoose.model("StakeholderType", stakeholderTypeSchema);
export default StakeholderType; 