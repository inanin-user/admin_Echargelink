export interface Job {
  _id: string;
  client: string;
  position: string;
  education: string;
  experience: string;
  companyProfile: string;
  responsibility: string;
  requirement: string;
  status: "active" | "hidden";
  startDate: string;
  endDate: string;
}
