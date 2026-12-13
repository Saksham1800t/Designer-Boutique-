import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' => works on any GitHub Pages URL (user.github.io/Repo-Name/) with no config.
export default defineConfig({
  base: './',
  plugins: [react()],
  define: {
    // GitHub Actions sets GITHUB_REPOSITORY = "owner/repo"; the admin uses it to know where to save.
    __REPO__: JSON.stringify(process.env.GITHUB_REPOSITORY || process.env.VITE_REPO || ''),
    __BRANCH__: JSON.stringify(process.env.VITE_BRANCH || process.env.GITHUB_REF_NAME || 'main'),
  },
  build: { target: 'es2020', chunkSizeWarningLimit: 700 },
});
