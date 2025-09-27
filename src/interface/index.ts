export interface IUser {
  id: string;
  email: string;
  username: string;
  password: string;
  role: "user" | "admin";
  created_at: string;
  updated_at: string;
  is_active: boolean;
}
export interface IMovie {
  id: string;
  name: string;
  description: string;
  release_date: string;
  genre: string;
  poster_url: string;
  duration: string;
  trailer: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
export interface ITheatre {
  id: string;
  name: string;
  location: string;
  capacity: number;
  created_at: string;
  updated_at: string;
  is_active: boolean;

}


export interface IShow {
  id: string;
  movie_id: string;
  theatre_id: string;
  date: string;
  time: string;
  ticket_price: number;
  booked_seats: number[];
  available_seats: number;
  created_at: string;
  updated_at: string;
  is_active: boolean;

  // run-time properties
  movie?: IMovie;
  theatre?: ITheatre;
}
export interface IBooking {
  id: string;
  user_id: string;
  show_id: string
  theatre_id: string;
  movie_id: string;
  seat_numbers: number[];
  total_amount: number;
  total_tickets: number;
  status:"booked"|"cancelled";
  payment_id?:string;
  created_at: string;
  updated_at: string;

  // run-time properties
  user?:IUser;
  show:IShow;
  movie?: IMovie;
  theatre?: ITheatre;
    
}
