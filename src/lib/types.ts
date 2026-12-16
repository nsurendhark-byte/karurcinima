export interface TheatreGroup {
  id: string;
  slug: string;
  name: string;
  address: string;
  landmark: string;
  city: string;
  pincode: string;
  phone: string;
  maps_url: string;
  description: string;
  photo_url: string | null;
  screens?: Screen[];
}

export interface Screen {
  id: string;
  group_id: string;
  slug: string;
  name: string;
  projection: string;
  sound: string;
  screen_type: string;
  facilities: string[];
  total_rows: number;
  seats_per_row: number;
  supports_couple_seats: number;
  active: number;
}

export interface Movie {
  id: string;
  slug: string;
  title: string;
  language: string;
  genre: string;
  certification: string;
  runtime_minutes: number;
  release_date: string;
  status: "NOW_SHOWING" | "COMING_SOON" | "ARCHIVED";
  synopsis: string;
  director: string;
  cast: string[];
  trailer_url: string | null;
  poster_url: string | null;
  backdrop_url: string | null;
  is_featured: number;
  is_trending: number;
  is_recommended: number;
  accent_color: string;
}

export interface ShowtimeWithContext {
  id: string;
  movie_id: string;
  screen_id: string;
  show_date: string;
  show_time: string;
  format: string;
  base_price: number;
  gold_price: number;
  recliner_price: number;
  couple_price: number;
  status: "SCHEDULED" | "CANCELLED";
  movie_title: string;
  movie_slug: string;
  movie_language: string;
  movie_certification: string;
  movie_runtime: number;
  movie_accent: string;
  screen_name: string;
  screen_slug: string;
  projection: string;
  sound: string;
  screen_type: string;
  total_rows: number;
  seats_per_row: number;
  supports_couple_seats: number;
  group_id: string;
  group_name: string;
  group_slug: string;
  group_address: string;
  group_phone: string;
}

export interface Offer {
  id: string;
  code: string;
  title: string;
  description: string;
  discount_type: "FLAT" | "PERCENT";
  discount_value: number;
  min_amount: number;
  max_discount: number;
  valid_from: string;
  valid_until: string;
  eligibility: string;
  active: number;
}
