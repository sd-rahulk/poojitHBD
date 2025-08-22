// eslint.config.mjs
import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      // ✅ Allow `any`
      "@typescript-eslint/no-explicit-any": "off",

      // ✅ Don’t force escaping quotes in JSX
      "react/no-unescaped-entities": "off",

      // ✅ Allow unused vars that start with _
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],

      // ✅ Disable prop-types since you’re using TypeScript
      "react/prop-types": "off",
    },
  },
];

export default eslintConfig;
