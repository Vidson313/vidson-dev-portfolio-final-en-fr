import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier/flat";

export default tseslint.config(
  { ignores: ["dist", "src/convex/_generated"] },
  {
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      eslintConfigPrettier,
    ],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": [
        "warn",
        {
          allowConstantExport: true,
          // Hooks and plain values exported alongside components are fine —
          // only-component files are not a requirement of this codebase.
          allowExportNames: [
            "useLang",
            "useContactModal",
            "STATUS_STYLES",
            "formatDate",
          ],
        },
      ],
    },
  },
  {
    // Vendor UI kit, entry point, test helpers and the read-only toolbar:
    // none of these need React Fast Refresh to work.
    files: [
      "src/components/ui/**",
      "src/main.tsx",
      "src/tests/**",
      "vly-toolbar-readonly.tsx",
    ],
    rules: {
      "react-refresh/only-export-components": "off",
    },
  },
);
