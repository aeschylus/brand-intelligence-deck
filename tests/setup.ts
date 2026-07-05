// Test setup — ensure DATABASE_URL is available
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set to run integration tests. " +
    "These tests use a real database."
  );
}
