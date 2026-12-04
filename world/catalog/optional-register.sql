-- Optional Harbour Register storage. Apply only when enabling this feature.
CREATE TABLE crownreach_harbour_register (
  singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
  revision INTEGER NOT NULL CHECK (revision > 0),
  document TEXT NOT NULL CHECK (length(document) <= 360000)
);
CREATE TABLE crownreach_harbour_mesh (
  digest TEXT PRIMARY KEY CHECK(length(digest)=64),
  mesh BLOB NOT NULL CHECK(length(mesh) BETWEEN 32 AND 393216)
);
