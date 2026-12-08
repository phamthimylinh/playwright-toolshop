import { randomUUID } from "crypto";
import { NewUser } from "../../types/user";

/**
 * Section 3.1 (03-test-design)
 * - Email must be unique
 * - Password must be randomly generated, at least 8 characters long,
 * and include unppercase letters, lowercase letters, numbers, and special characters
 */
export function buildUser(): NewUser {
  const unique = `${Date.now()}.${Math.floor(Math.random() * 10000)}`;
  return {
    first_name: "Qa",
    last_name: "Auto",
    email: `qa.${unique}@example.com`,
    password: `Qa1!${randomUUID().slice(0, 8)}`,
  };
}
