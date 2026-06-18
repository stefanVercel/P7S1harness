// Domain seed module.
//
// The harness ingest (`harness/scripts/db-ingest.mjs`) applies the schema
// migrations from `schema/`, then calls this module's named `seed` export with
// a connected postgres client:
//
//   export async function seed(sql) { ... }
//
//   - `sql` is a tagged-template query function (parameterized — interpolated
//     values are sent as bind params, never string-concatenated).
//
// Keep it idempotent (INSERT ... ON CONFLICT DO UPDATE). Prefer generating
// synthetic rows here over committing large data files.

/**
 * @param {import("postgres").Sql} sql connected postgres client
 */
export async function seed(sql) {
  const categories = ["alpha", "beta", "gamma"];
  let inserted = 0;

  for (let i = 1; i <= 30; i++) {
    const category = categories[i % categories.length];
    const value = Math.round(Math.random() * 1000) / 10;
    await sql`
      insert into items (name, category, value)
      values (${`Item ${i}`}, ${category}, ${value})
    `;
    inserted++;
  }

  console.log(`seeded ${inserted} items`);
}
