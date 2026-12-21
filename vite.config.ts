import { defineConfig } from "vite";

// GitHub Pages visar appen under /<repo-namn>/, inte i roten.
// "./" gör alla sökvägar relativa, så appen fungerar var den än ligger.
export default defineConfig({
  base: "./",
});
