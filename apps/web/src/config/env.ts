import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("FrameFlow"),
  NEXT_PUBLIC_API_URL: z.string().url().default("http://localhost:8080"),
  NEXT_PUBLIC_MAX_IMAGE_SIZE_MB: z.coerce.number().positive().default(25),
  NEXT_PUBLIC_MAX_AUDIO_SIZE_MB: z.coerce.number().positive().default(100),
  NEXT_PUBLIC_MAX_VIDEO_SIZE_MB: z.coerce.number().positive().default(500)
});

export type AppEnv = z.infer<typeof envSchema>;

export const env = envSchema.parse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_MAX_IMAGE_SIZE_MB: process.env.NEXT_PUBLIC_MAX_IMAGE_SIZE_MB,
  NEXT_PUBLIC_MAX_AUDIO_SIZE_MB: process.env.NEXT_PUBLIC_MAX_AUDIO_SIZE_MB,
  NEXT_PUBLIC_MAX_VIDEO_SIZE_MB: process.env.NEXT_PUBLIC_MAX_VIDEO_SIZE_MB
});

export { envSchema };
