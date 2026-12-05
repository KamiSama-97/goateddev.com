// ABOUTME: Vitest configuration: the tests live in tests/ and cover the build checks.
// ABOUTME: The pages themselves are checked by `npm run build`, which runs the same checks on dist/.
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { include: ["tests/**/*.test.ts"] },
});
