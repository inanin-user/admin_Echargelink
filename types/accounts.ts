export interface BackendUser {
    _id: string;
    username: string;
    level: number;
    restriction: string[]
    client: string
  }
  