import { test as setup, expect } from '@playwright/test';
import { env } from '../src/config/env';
import fs from 'fs';
import path from 'path';

const authFile = path.join(__dirname, '../playwright/.auth/user.json');

// 1. Setup API login for customer user
setup('API login for customer user', async ({ request }) => {
  const email = env.userEmail;
  const password = env.userPassword;
  const url = env.apiURL;
  if (!email || !password || !url) {
    throw new Error('USER_EMAIL / USER_PASSWORD / API_URL did not set');
  }

  const response = await request.post(`${env.apiURL}/users/login`, {
    data: { email, password },
  });
  
  await expect(response).toBeOK();
   const { access_token } = await response.json(); 
 
  const state = {
    cookies: [],
    origins: [{
      origin: new URL(env.baseURL).origin,
      localStorage: [{ name: 'auth-token', value: access_token }]
    }],
  }
  fs.mkdirSync(path.dirname(authFile), { recursive: true });
  fs.writeFileSync(authFile, JSON.stringify(state));
});
