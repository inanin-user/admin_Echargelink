import mongoose, { Schema, models } from "mongoose";

const usersSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: false,
    },
    phoneNumber: {
      type: String,
      required: false,
      default: "",
    },
    client: {
      type: String,
      required: false,
      default: "",
    },
    points: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { timestamps: true },
  { collection: "users" }
);

const Users = models.Users || mongoose.model("Users", usersSchema);
export default Users;
