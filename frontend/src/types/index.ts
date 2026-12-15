export type UserRole = "guest" | "host";

export type User = {
  id: string;
  firstName: string;
  lastName?: string;
  email: string;
  userType: UserRole;
};

export type Session = {
  token: string;
  user: User;
};

export type Home = {
  _id: string;
  houseName: string;
  price: number;
  location: string;
  rating: number;
  photo?: string;
  description?: string;
  host?: Pick<User, "firstName" | "lastName">;
};

export type Booking = {
  _id: string;
  home: Home;
  checkIn: string;
  checkOut: string;
  guestNames: string[];
  totalPrice: number;
  guest: User;
};

export type ReservationForm = {
  guests: number;
  guestNames: string[];
  checkIn?: string;
  checkOut?: string;
};
