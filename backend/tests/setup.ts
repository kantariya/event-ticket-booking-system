import { afterAll, beforeEach } from "vitest";
import {
  assertTestDatabase,
  disconnectPrisma,
  loadTestEnv,
  resetDatabase,
} from "./helpers/db.js";

loadTestEnv();
assertTestDatabase();

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await disconnectPrisma();
});
