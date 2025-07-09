import mongoose, { Schema, models } from "mongoose";

const backendUserSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: false,
    },
    firstName: {
      type: String,
      required: false,
    },
    lastName: {
      type: String,
      required: false,
    },
    level: {
      type: Number,
      required: true,
    },
    restriction: {
      type: Array,
      required: true
    },
    client: {
      type: String,
      required: false,
      default: ""
    }
  },
  { timestamps: true }
);

const BackendUser =
  models.BackendUser || mongoose.model("BackendUser", backendUserSchema);
export default BackendUser;
