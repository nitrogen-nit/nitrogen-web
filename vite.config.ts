import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Ảnh trong bộ sưu tập chỉ tải khi cuộn tới, nên không nhúng ảnh nhỏ vào file JS.
    assetsInlineLimit: (file) => (file.endsWith('.webp') ? false : undefined),
  },
});
