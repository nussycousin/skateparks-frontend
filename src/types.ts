export type Location = { lat: number; lng: number };

export type User = {
  _id: string;
  username: string;
};

export type Comment = {
  _id: string;
  text: string;
  rating: number;
  createdAt: string;
  user: User;
};

export type TrafficLevel = "low" | "medium" | "high";

export type Skatepark = {
  _id: string;
  name: string;
  address?: string | null;
  imageUrl?: string | null;
  location: Location;
  comments?: Comment[];
  // UI-only (client state)
  ui_rating?: number;        
  ui_reviewsCount?: number;  
  ui_traffic?: TrafficLevel;
};