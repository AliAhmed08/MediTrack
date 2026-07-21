/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.cjs"],
  moduleNameMapper: {
    // Vite lets components `import "./Foo.css"` directly - Jest has no
    // CSS loader, so map any stylesheet import to a harmless stub.
    "\\.(css|less|scss|sass)$": "identity-obj-proxy",
  },
  transform: {
    "^.+\\.(js|jsx)$": "babel-jest",
  },
  testMatch: ["<rootDir>/src/**/__tests__/**/*.test.{js,jsx}"],
  collectCoverageFrom: ["src/**/*.{js,jsx}", "!src/main.jsx"],
};
