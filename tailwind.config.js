/** @type {import('tailwindcss').Config} */
const config = {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                vortix: {
                    primary: '#0066FF',
                    secondary: '#00C9FF',
                    dark: '#0A0E27',
                    darker: '#050811',
                    success: '#00FF88',
                    warning: '#FFB800',
                    danger: '#FF3366',
                    critical: '#FF0000',
                }
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            }
        },
    },
    plugins: [],
}

export default config

