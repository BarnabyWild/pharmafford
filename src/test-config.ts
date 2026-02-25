// Test file to verify TypeScript configuration
import { Database } from "bun:sqlite";

// Test strict mode
const test: string = "hello";

// Test JSX would be in .tsx file
export const config = {
  database: Database,
  message: test
};
