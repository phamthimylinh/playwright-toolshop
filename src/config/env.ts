import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set (.env or GitHub Secrets/Variables)`);
  return value;
}

const toolshopEnv = process.env.TOOLSHOP_ENV === 'prod' ? 'prod' : 'stage';

export const env = {
  toolshopEnv,
  baseURL: toolshopEnv === 'prod'
    ? 'https://practicesoftwaretesting.com/'
    : 'https://with-bugs.practicesoftwaretesting.com/',
  apiURL: required('API_URL'),
  userEmail: required('USER_EMAIL'),
  userPassword: required('USER_PASSWORD'),
} as const;
