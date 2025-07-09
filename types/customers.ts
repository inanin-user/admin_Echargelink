export interface Customer {
  // _id: string;
  name: {
    english: string;
    chinese: string;
  };
  address: {
    english: string;
    chinese: string;
  };
  phoneNumber: string;
  email: string;
  additionalContact: {
    name: string;
    phoneNumber: string;
  }[];
  createdAt?: string
  customerImage?: string
}
