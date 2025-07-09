export type RecipientType = {
  prospects: boolean;
  customers: boolean;
  suppliers: boolean;
  customList: string[];
};

export type Newsletter = {
  _id: string
  subject: string
  content: string
  recipients: RecipientType
  createdAt: string
}