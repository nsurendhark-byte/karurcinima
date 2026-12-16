import { getDb } from "./db";
import type { Movie, Offer, Screen, ShowtimeWithContext, TheatreGroup } from "./types";

export function releaseExpiredHolds() {
  const db = getDb();
  const expired = db
    .prepare("SELECT DISTINCT booking_id FROM booked_seats WHERE status = 'HELD' AND expires_at IS NOT NULL AND expires_at < datetime('now')")
    .all() as { booking_id: string }[];

  if (expired.length === 0) return;

  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare("DELETE FROM booked_seats WHERE status = 'HELD' AND expires_at IS NOT NULL AND expires_at < datetime('now')").run();
    const markExpired = db.prepare("UPDATE bookings SET status = 'EXPIRED', payment_status = 'HOLD_EXPIRED' WHERE id = ? AND status = 'PENDING_PAYMENT'");
    for (const row of expired) {
      markExpired.run(row.booking_id);
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

function mapMovieRow(row: Record<string, unknown>): Movie {
  let cast: string[] = [];
  try {
    cast = JSON.parse(String(row.cast_json || "[]"));
  } catch {
    cast = [];
  }
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    language: String(row.language),
    genre: String(row.genre),
    certification: String(row.certification),
    runtime_minutes: Number(row.runtime_minutes),
    release_date: String(row.release_date),
    status: row.status as Movie["status"],
    synopsis: String(row.synopsis),
    director: String(row.director),
    cast,
    trailer_url: row.trailer_url ? String(row.trailer_url) : null,
    poster_url: row.poster_url ? String(row.poster_url) : null,
    backdrop_url: row.backdrop_url ? String(row.backdrop_url) : null,
    is_featured: Number(row.is_featured),
    is_trending: Number(row.is_trending),
    is_recommended: Number(row.is_recommended),
    accent_color: String(row.accent_color || "#F5B82E"),
  };
}

function mapScreenRow(row: Record<string, unknown>): Screen {
  let facilities: string[] = [];
  try {
    facilities = JSON.parse(String(row.facilities_json || "[]"));
  } catch {
    facilities = [];
  }
  return {
    id: String(row.id),
    group_id: String(row.group_id),
    slug: String(row.slug),
    name: String(row.name),
    projection: String(row.projection),
    sound: String(row.sound),
    screen_type: String(row.screen_type),
    facilities,
    total_rows: Number(row.total_rows),
    seats_per_row: Number(row.seats_per_row),
    supports_couple_seats: Number(row.supports_couple_seats),
    active: Number(row.active),
  };
}

export function getAllMovies(includeArchived = false): Movie[] {
  const db = getDb();
  const rows = db
    .prepare(
      includeArchived
        ? "SELECT * FROM movies ORDER BY status ASC, is_featured DESC, release_date DESC"
        : "SELECT * FROM movies WHERE status != 'ARCHIVED' ORDER BY status ASC, is_featured DESC, release_date DESC"
    )
    .all() as Record<string, unknown>[];
  return rows.map(mapMovieRow);
}

export function getMovieBySlug(slug: string): Movie | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM movies WHERE slug = ?").get(slug) as Record<string, unknown> | undefined;
  return row ? mapMovieRow(row) : null;
}

export function getAllTheatreGroups(): TheatreGroup[] {
  const db = getDb();
  const groups = db.prepare("SELECT * FROM theatre_groups ORDER BY name ASC").all() as Record<string, unknown>[];
  const screens = db.prepare("SELECT * FROM screens WHERE active = 1 ORDER BY name ASC").all() as Record<string, unknown>[];
  const screenList = screens.map(mapScreenRow);

  return groups.map((g) => ({
    id: String(g.id),
    slug: String(g.slug),
    name: String(g.name),
    address: String(g.address),
    landmark: String(g.landmark),
    city: String(g.city),
    pincode: String(g.pincode),
    phone: String(g.phone),
    maps_url: String(g.maps_url),
    description: String(g.description),
    photo_url: g.photo_url ? String(g.photo_url) : null,
    screens: screenList.filter((s) => s.group_id === String(g.id)),
  }));
}

export function getTheatreGroupBySlug(slug: string): TheatreGroup | null {
  const all = getAllTheatreGroups();
  return all.find((g) => g.slug === slug) ?? null;
}

export function getShowtimes(filters?: {
  movieId?: string;
  groupId?: string;
  screenId?: string;
  showDate?: string;
}): ShowtimeWithContext[] {
  const db = getDb();
  const clauses: string[] = ["st.status = 'SCHEDULED'"];
  const params: string[] = [];

  if (filters?.movieId) {
    clauses.push("st.movie_id = ?");
    params.push(filters.movieId);
  }
  if (filters?.groupId) {
    clauses.push("tg.id = ?");
    params.push(filters.groupId);
  }
  if (filters?.screenId) {
    clauses.push("st.screen_id = ?");
    params.push(filters.screenId);
  }
  if (filters?.showDate) {
    clauses.push("st.show_date = ?");
    params.push(filters.showDate);
  }

  const sql = `
    SELECT
      st.*,
      m.title AS movie_title,
      m.slug AS movie_slug,
      m.language AS movie_language,
      m.certification AS movie_certification,
      m.runtime_minutes AS movie_runtime,
      m.accent_color AS movie_accent,
      sc.name AS screen_name,
      sc.slug AS screen_slug,
      sc.projection,
      sc.sound,
      sc.screen_type,
      sc.total_rows,
      sc.seats_per_row,
      sc.supports_couple_seats,
      tg.id AS group_id,
      tg.name AS group_name,
      tg.slug AS group_slug,
      tg.address AS group_address,
      tg.phone AS group_phone
    FROM showtimes st
    JOIN movies m ON m.id = st.movie_id
    JOIN screens sc ON sc.id = st.screen_id
    JOIN theatre_groups tg ON tg.id = sc.group_id
    WHERE ${clauses.join(" AND ")}
    ORDER BY st.show_date ASC, st.show_time ASC
  `;
  const rows = db.prepare(sql).all(...params) as unknown as ShowtimeWithContext[];
  return rows.map((r) => ({ ...r }));
}

export function getShowtimeById(id: string): ShowtimeWithContext | null {
  const db = getDb();
  const row = db
    .prepare(`
      SELECT
        st.*,
        m.title AS movie_title,
        m.slug AS movie_slug,
        m.language AS movie_language,
        m.certification AS movie_certification,
        m.runtime_minutes AS movie_runtime,
        m.accent_color AS movie_accent,
        sc.name AS screen_name,
        sc.slug AS screen_slug,
        sc.projection,
        sc.sound,
        sc.screen_type,
        sc.total_rows,
        sc.seats_per_row,
        sc.supports_couple_seats,
        tg.id AS group_id,
        tg.name AS group_name,
        tg.slug AS group_slug,
        tg.address AS group_address,
        tg.phone AS group_phone
      FROM showtimes st
      JOIN movies m ON m.id = st.movie_id
      JOIN screens sc ON sc.id = st.screen_id
      JOIN theatre_groups tg ON tg.id = sc.group_id
      WHERE st.id = ?
    `)
    .get(id) as unknown as ShowtimeWithContext | undefined;
  return row ? { ...row } : null;
}

export function getActiveOffers(): Offer[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM offers WHERE active = 1 ORDER BY valid_until ASC").all() as unknown as Offer[];
  return rows.map((r) => ({ ...r }));
}
