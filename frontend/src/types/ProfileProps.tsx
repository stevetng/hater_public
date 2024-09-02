export type ProfileProps = {
  name: string;
  email: string;
  phone: string;
  active: boolean;
  sends: number;
  topics: [string];
  createdAt: number;
};
