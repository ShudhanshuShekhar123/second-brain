import dotenv from 'dotenv';

dotenv.config();

const required = ['MONGODB_URI', 'GEMINI_API_KEY'] as const;
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI as string,
  geminiApiKey: process.env.GEMINI_API_KEY as string,
  defaultUserId: process.env.DEFAULT_USER_ID || 'demo-user',
};
