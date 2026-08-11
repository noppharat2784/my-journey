CREATE TABLE analytics_events (
  event_id TEXT PRIMARY KEY,
  schema_version INTEGER NOT NULL,
  session_id TEXT NOT NULL,
  event_name TEXT NOT NULL,
  page TEXT NOT NULL,
  language TEXT NOT NULL,
  properties_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX idx_analytics_events_name
ON analytics_events(event_name);

CREATE INDEX idx_analytics_events_created
ON analytics_events(created_at);

CREATE INDEX idx_analytics_events_session
ON analytics_events(session_id);
