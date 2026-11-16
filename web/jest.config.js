const nextJest = require("next/jest");

const createJestConfig = nextJest({
  // Lets next/jest load next.config.js and .env files into the test env.
  dir: "./",
});

/** @type {import('jest').Config} */
const config = {
  // No React components are rendered in these tests (the async Server
  // Components in app/event-plans can't be rendered by Jest at all — see
  // https://nextjs.org/docs/app/guides/testing/jest — which is why the
  // cross-layer regression check lives in scripts/, not here). Everything
  // tested here is plain functions and Route Handler exports, so the
  // lighter "node" environment is enough; no jsdom needed.
  testEnvironment: "node",
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },
};

module.exports = createJestConfig(config);
