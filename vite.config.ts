import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
export default defineConfig({
 base: process.env.PANCHANG_BASE || "/",
 plugins:[react()],
 test:{include:['tests/**/*.test.{ts,tsx}'],testTimeout:30000},
});
