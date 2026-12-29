import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
    test: {
        alias: { '@/test': resolve(__dirname, 'tests') },
        server: {
            deps: {
                inline: ['vuetify'],
            },
        },
        environment: 'jsdom',
    },
    plugins: [vue()],
})
