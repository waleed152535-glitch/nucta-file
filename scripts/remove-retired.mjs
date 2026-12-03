/**
 * Runs before every build (npm "prebuild"). Deletes files an earlier build
 * had that this one replaced: copying a new build over the repository never
 * deletes anything, and some leftovers stop Next.js from building.
 * Add a path here whenever a build removes or renames a file.
 */
import { existsSync, rmSync } from "node:fs";

const RETIRED = [
  // build 63: robots.txt and sitemap.xml moved to app/robots.txt/route.ts and app/sitemap.xml/route.ts
  "app/robots.ts",
  "app/sitemap.ts",
];

for (const path of RETIRED) {
  if (existsSync(path)) {
    rmSync(path);
    console.log(`Removed retired file ${path}`);
  }
}
