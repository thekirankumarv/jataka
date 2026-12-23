import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
  {
    // Three.js objects are mutated in the frame loop by design.
    files: ["components/{Sky,Instrument,Leaves,Scene}.tsx"],
    rules: { "react-hooks/immutability": "off" },
  },
]);

export default eslintConfig;
