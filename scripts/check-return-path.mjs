// Checks the web safeReturnPath against the case list shared with the API (run: npm run test:return-path).
import { readFileSync } from "node:fs";
import { safeReturnPath } from "../src/lib/auth/returnPath.ts";

const cases = JSON.parse(readFileSync(new URL("./return-path-cases.json", import.meta.url), "utf8"));
let failures = 0;
for (const v of cases.reject) {
  const got = typeof v === "string" ? safeReturnPath(v) : null; // non-strings never reach the helper
  if (got !== null) { failures++; console.error(`should reject: ${JSON.stringify(v)} -> ${got}`); }
}
for (const v of cases.accept) {
  if (safeReturnPath(v) !== v) { failures++; console.error(`should accept: ${JSON.stringify(v)}`); }
}
console.log(`${cases.reject.length + cases.accept.length - failures}/${cases.reject.length + cases.accept.length} return path cases ok`);
process.exit(failures ? 1 : 0);
