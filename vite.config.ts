import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const port = Number(env.PORT || process.env.PORT || 3000);
  const host = env.HOST || process.env.HOST || '0.0.0.0';

  const apiBaseUrl =
    env.VITE_API_BASE_URL ||
    env.API_BASE_URL ||
    env.REACT_APP_API_BASE_URL ||
    process.env.VITE_API_BASE_URL ||
    process.env.API_BASE_URL ||
    process.env.REACT_APP_API_BASE_URL ||
    'http://127.0.0.1:8000';

  return {
    plugins: [react()],
    server: {
      host: host,
      port: port,
      strictPort: false,
    },
    define: {
      'import.meta.env.VITE_API_BASE_URL': JSON.stringify(apiBaseUrl),
    },
  };
});
