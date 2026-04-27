import json from "@eslint/json";
import next from "eslint-config-next";
import prettier from "eslint-config-prettier";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    ignores: ["**/*.js", "**/*.cjs", "**/*.mjs"],
  },

  {
    files: ["**/*.json"],
    plugins: { json },
    language: "json/json",
    rules: {
      ...json.configs.recommended.rules,
      ...next.rules,
      ...prettier.rules,
    },
  },
]);
