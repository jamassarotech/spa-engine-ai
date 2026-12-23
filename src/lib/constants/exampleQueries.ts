/**
 * Example queries for homepage
 */

export const EXAMPLE_QUERIES = [
  "is lg c4 worth it",
  "samsung s90d vs lg c4",
  "best laptop for students",
  "iphone 17 vs pixel 10",
] as const;

export type ExampleQuery = (typeof EXAMPLE_QUERIES)[number];
