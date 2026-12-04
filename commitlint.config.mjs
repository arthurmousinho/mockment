export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "type-enum": [
      2,
      "always",
      [
        "feat",
        "fix",
        "refactor",
        "ui",
        "docs",
        "chore",
        "style",
        "test",
        "perf",
        "build",
        "ci",
        "revert",
      ],
    ],
  },
};
