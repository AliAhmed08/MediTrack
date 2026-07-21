module.exports = {
  ci: {
    collect: {
      // Serves the already-built static bundle (client/dist) rather than
      // spinning up the Vite dev server, so the audit reflects the same
      // optimized build that ships to production (minified, code-split,
      // no dev-mode React overhead).
      staticDistDir: "./client/dist",
      numberOfRuns: 3,
      settings: {
        preset: "desktop",
      },
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.8 }],
        "categories:accessibility": ["error", { minScore: 0.9 }],
        "categories:best-practices": ["error", { minScore: 0.9 }],
        // SEO isn't a priority for an internal clinical dashboard behind
        // auth, so it's collected/reported but doesn't fail the build.
        "categories:seo": "off",
      },
    },
    upload: {
      target: "temporary-public-storage",
    },
  },
};
