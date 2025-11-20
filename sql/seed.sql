-- Seed test user and a couple of todos
-- Password: test1234
INSERT INTO users (email, password_hash, name)
VALUES ('test@example.com', 'upWe53a4AkZUZh6CqIExwQ==:b3UxDC7KDaUjO/BsVjCXS50/ynThhJuwF1x0Hh/2Mj8=', 'Test User')
ON CONFLICT (email) DO NOTHING;

-- Link todos to the seeded user
INSERT INTO todos (title, completed, user_id)
VALUES
  ('Review onboarding copy', false, (SELECT id FROM users WHERE email = 'test@example.com' LIMIT 1)),
  ('Ship JAM dashboard polish', false, (SELECT id FROM users WHERE email = 'test@example.com' LIMIT 1))
ON CONFLICT DO NOTHING;
