import mongoose, { Schema, models } from "mongoose";

const categoriesSchema = new Schema(
  {
    categoryName: {
      type: String,
      required: true,
    },
    products: {
      type: [String],
      default: [],
    },
    categoryImage: {
      type: String,
      default: "/pexels-melvin-buezo-1253763-2529148.jpg"
    },
    client: {
      type: String,
      default: ""
    }
  },
  { timestamps: true },
  { collection: "categories" }
);

const Categories =
  models.Categories || mongoose.model("Categories", categoriesSchema);
export default Categories;
