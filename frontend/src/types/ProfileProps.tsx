export type ProfileProps = {
  name: string;
  email: string;
  phone: string;
  active: boolean;
  sends: number;
  goals: string;
  messagingFrequency: string;
  createdAt: number;
  activePeriods: { start: number; end: number }[];
};
