import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [react()],

    server: {
        host: "localhost",
        port: 9165,
        strictPort: true,
    },

    build: {
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (!id.includes("node_modules")) return;
                    if (id.includes("@supabase")) return "vendor-supabase";
                    if (id.includes("recharts") || id.includes("d3-")) {
                        return "vendor-recharts";
                    }
                    if (
                        id.includes("chart.js") ||
                        id.includes("react-chartjs-2")
                    ) {
                        return "vendor-chartjs";
                    }
                    if (id.includes("lucide-react")) return "vendor-icons";
                    if (
                        id.includes("/react/") ||
                        id.includes("/react-dom/") ||
                        id.includes("\\react\\") ||
                        id.includes("\\react-dom\\")
                    ) {
                        return "vendor-react";
                    }
                },
            },
        },
    },
});
