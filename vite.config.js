import { defineConfig } from 'vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    // Запускает react compiler; закомментировать, если не нужен
    babel({

      presets: [
        // оптимизирует только opt-in компоненты с 'use memo' в начале
        reactCompilerPreset({ compilationMode: 'annotation' })
        // // оптимизирует всё
        // reactCompilerPreset()
      ],
    }),
    tailwindcss(),
  ],
});
