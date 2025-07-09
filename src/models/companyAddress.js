import { Schema, models, model } from "mongoose";

const companyAddressSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    default: {
      type: Boolean,
      required: true,
    },
    client: {
      type: String,
      required: true,
    }
  },
  { timestamps: true, collection: 'hr-companyaddress' }
);

const CompanyAddress = models.CompanyAddress || model("CompanyAddress", companyAddressSchema);
export default CompanyAddress;
