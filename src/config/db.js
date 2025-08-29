import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';

// Resolve the database path from the environment variable or use a default
const dbPath = process.env.DATABASE_URL || path.resolve('data/development.sqlite');
const dbDir = path.dirname(dbPath);

// Ensure the directory for the database file exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
  console.log(`Created database directory at ${dbDir}`);
}

const verboseSqlite3 = sqlite3.verbose();
const db = new verboseSqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
    throw err;
  } else {
    console.log(`Connected to the SQLite database at ${dbPath}`);
    initializeDB(db);
  }
});

function initializeDB(dbInstance) {
  const createLeadsTable = `
    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY,
      firstName TEXT NOT NULL,
      lastName TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      companyName TEXT NOT NULL,
      companySize TEXT NOT NULL CHECK(companySize IN ('1-10', '11-50', '51-200', '201-500', '501-1000', '1001+')),
      address TEXT,
      createdAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      updatedAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );
  `;

  const createUpdatedAtTrigger = `
    CREATE TRIGGER IF NOT EXISTS update_leads_updatedAt
    AFTER UPDATE ON leads
    FOR EACH ROW
    BEGIN
      UPDATE leads
      SET updatedAt = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
      WHERE id = OLD.id;
    END;
  `;

  dbInstance.serialize(() => {
    dbInstance.run(createLeadsTable, (err) => {
      if (err) {
        console.error('Error creating leads table:', err.message);
      } else {
        console.log('Table "leads" is ready.');
      }
    });

    dbInstance.run(createUpdatedAtTrigger, (err) => {
      if (err) {
        console.error('Error creating updatedAt trigger:', err.message);
      } else {
        console.log('Trigger "update_leads_updatedAt" is ready.');
      }
    });
  });
}

export default db;