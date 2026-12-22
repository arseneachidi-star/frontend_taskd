
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Génère les fichiers nécessaires à l'exécution autonome avec Docker.
  output: "standalone",

  // Les images sont servies sans optimisation par Next.js.
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
