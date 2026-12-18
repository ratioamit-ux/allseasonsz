CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY NOT NULL,
  booking_reference TEXT NOT NULL UNIQUE,
  request_id TEXT NOT NULL UNIQUE,
  trip_type TEXT NOT NULL CHECK (trip_type IN ('one_way', 'round_trip')),
  pickup_location TEXT NOT NULL,
  dropoff_location TEXT NOT NULL,
  pickup_date TEXT NOT NULL,
  pickup_time TEXT NOT NULL,
  return_date TEXT,
  return_time TEXT,
  passengers INTEGER NOT NULL CHECK (passengers BETWEEN 1 AND 12),
  vehicle_type TEXT,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')),
  source TEXT NOT NULL DEFAULT 'website',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (
    (trip_type = 'one_way' AND return_date IS NULL AND return_time IS NULL)
    OR
    (trip_type = 'round_trip' AND return_date IS NOT NULL AND return_time IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_bookings_status_created
  ON bookings(status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_bookings_pickup_date
  ON bookings(pickup_date);

CREATE INDEX IF NOT EXISTS idx_bookings_customer_email
  ON bookings(customer_email);
