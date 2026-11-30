import eslint from "eslint-config-next";

export default eslint({
  extends: ["next/core-web-vitals", "next/typescript"],
  rules: {
    "react-hooks/set-state-in-effect": "warn",
  },
});
