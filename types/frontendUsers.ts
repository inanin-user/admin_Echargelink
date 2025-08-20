export interface User {
  _id: string;
  email: string;
  name: string;
  password: string;
  phoneNumber: string;
  points: number;
  client: string;
  address?: {
    english: string;
    chinese: string;
  };
  additionalContact: {
    name: string;
    phoneNumber: string;
  }[];
  image?: string;
}
  