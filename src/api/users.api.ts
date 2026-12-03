import type { APIRequestContext } from "@playwright/test";
import { env } from "../config/env";
import { NewUser } from "../types/user";
import { headers } from "../constant";

export class UsersApi {
  private readonly request: APIRequestContext;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  register(user: NewUser) {
    return this.request.post(`${env.apiURL}/users/register`, {
      data: user,
      headers,
    });
  }

  login(email: string, password: string) {
    return this.request.post(`${env.apiURL}/users/login`, {
      data: { email, password },
      headers,
    });
  }
}
