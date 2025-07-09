export interface Prospect {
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
    email: string
    createdAt?: string
  }
  