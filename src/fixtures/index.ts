import { test as base } from "@playwright/test";
import { UsersApi } from "../api/users.api";

type Fixtures = { usersApi: UsersApi };

export const test = base.extend<Fixtures>({
  usersApi: async ({ request }, use) => {
    await use(new UsersApi(request));
  },
});

export { expect } from "@playwright/test";
