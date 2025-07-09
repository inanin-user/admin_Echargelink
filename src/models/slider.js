import mongoose, { Schema, models } from "mongoose";

const sliderSchema = new Schema(
  {
    client: {
      type: String,
      required: true,
    },
    page: {
      type: [
        {
          title: String,
          description: String,
          buttonText: String,
          buttonUrl: String,
          image: String,
          color: String
        },
      ],
      required: true,
    },
  },
  { timestamps: true },
  { collection: "sliders" }
);

const Slider = models.Slider || mongoose.model("Slider", sliderSchema);
export default Slider;
