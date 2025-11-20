import { query } from "./db";
import { hashPassword } from "./utils/auth";

async function ensureTables() {
  // Users table
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  // Todos table (basic shape; columns may be extended below)
  await query(`
    CREATE TABLE IF NOT EXISTS todos (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      completed BOOLEAN DEFAULT FALSE,
      completed_at TIMESTAMP,
      due_at TIMESTAMP,
      category TEXT DEFAULT 'general',
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS sticky_notes (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      body TEXT,
      color TEXT DEFAULT '#fef9c3',
      user_id INTEGER,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS calendar_events (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      start_at TIMESTAMP NOT NULL,
      end_at TIMESTAMP NOT NULL,
      color TEXT DEFAULT '#d9f2f7',
      user_id INTEGER,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);
}

async function ensureTodoUserLink() {
  // Add user_id column if missing
  await query(`ALTER TABLE todos ADD COLUMN IF NOT EXISTS user_id INTEGER;`);
  await query(`ALTER TABLE todos ADD COLUMN IF NOT EXISTS completed_at TIMESTAMP;`);
  await query(`ALTER TABLE todos ADD COLUMN IF NOT EXISTS due_at TIMESTAMP;`);
  await query(`ALTER TABLE todos ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'general';`);

  // Seed user is ensured later; foreign key + not null after linking rows
  await query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE table_name = 'todos'
          AND constraint_type = 'FOREIGN KEY'
          AND constraint_name = 'todos_user_id_fkey'
      ) THEN
        ALTER TABLE todos
        ADD CONSTRAINT todos_user_id_fkey
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
      END IF;
    END$$;
  `);
}

async function seedTestUser() {
  if (process.env.SEED_TEST_USER === "false") return;

  const email = "test@example.com";
  const name = "Test User";
  const passwordHash = hashPassword("test1234");

  await query(
    `
    INSERT INTO users (email, password_hash, name)
    VALUES ($1, $2, $3)
    ON CONFLICT (email) DO NOTHING;
  `,
    [email, passwordHash, name]
  );

  // Assign any NULL todos to the test user and insert a sample todo
  await query(
    `
    UPDATE todos
    SET user_id = u.id
    FROM users u
    WHERE todos.user_id IS NULL
      AND u.email = $1;
  `,
    [email]
  );

  await query(
    `
    INSERT INTO todos (title, completed, user_id)
    SELECT $1, false, id FROM users WHERE email = $2
    ON CONFLICT DO NOTHING;
  `,
    ["Review onboarding copy", email]
  );

  // Ensure user_id is NOT NULL after linking
  await query(`
    ALTER TABLE todos
    ALTER COLUMN user_id SET NOT NULL;
  `);

  await query(`ALTER TABLE sticky_notes ALTER COLUMN user_id SET NOT NULL;`);
  await query(`ALTER TABLE calendar_events ALTER COLUMN user_id SET NOT NULL;`);

  // Seed a sticky note and calendar event for the test user
  await query(
    `
    INSERT INTO sticky_notes (title, body, color, user_id)
    SELECT $1, $2, $3, id FROM users WHERE email = $4
    ON CONFLICT DO NOTHING;
  `,
    ["Social Media", "Plan content calendar", "#fef9c3", email]
  );

  await query(
    `
    INSERT INTO calendar_events (title, start_at, end_at, color, user_id)
    SELECT $1, NOW(), NOW() + interval '1 hour', $2, id FROM users WHERE email = $3
    ON CONFLICT DO NOTHING;
  `,
    ["Sample event", "#d9f2f7", email]
  );
}

export async function bootstrap() {
  await ensureTables();
  await ensureTodoUserLink();
  await seedTestUser();
}
