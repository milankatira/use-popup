import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // New in eslint-plugin-react-hooks 7. Temporary: fix the effects that copy
      // query data into state, then remove this override.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  // widget.umd.js is built from widget/.
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "public/widget.umd.js"]),
]);

export default eslintConfig;
