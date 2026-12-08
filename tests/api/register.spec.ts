import { test, expect } from "../../src/fixtures";
import { buildUser } from "../../src/data/factory/user";

test(
  "TC-REG-02: register with 4 required fields, then log in",
  { tag: "@smoke" },
  async ({ usersApi }) => {
    const user = buildUser();

    console.log("register:", user);

    const registerRes = await usersApi.register(user);
    expect(registerRes.status()).toBe(201);

    const loginRes = await usersApi.login(user.email, user.password);
    expect(loginRes.status()).toBe(200);
  },
);
