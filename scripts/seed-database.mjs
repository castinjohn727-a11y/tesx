/**
 * seed-database.mjs
 *
 * Seeds the database from the JSON exports in /seed-data.
 * For each collection it WIPES all existing documents first, then inserts
 * the data from the matching JSON file.
 *
 * Collections seeded:
 *   - investmentplans
 *   - membershiptiers
 *   - projectinvestments
 *   - shopproducts
 *
 * Usage:
 *   npm run seed:db
 *
 * Env (.env):
 *   MONGODB_URI   (required)  full connection string
 *   MONGODB_DB    (optional)  override database name if not present in the URI
 */
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

import { MongoClient } from "mongodb";
import { EJSON } from "bson";
import dotenv from "dotenv";
import { readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const SEED_DIR = path.resolve(__dirname, "../seed-data");

// Each seed-data file maps directly to its MongoDB collection name.
const SEED_MAP = [
  { file: "investmentplans.json", collection: "investmentplans" },
  { file: "membershiptiers.json", collection: "membershiptiers" },
  { file: "projectinvestments.json", collection: "projectinvestments" },
  { file: "shopproducts.json", collection: "shopproducts" },
];

function loadJson(file) {
  const fullPath = path.join(SEED_DIR, file);
  const raw = readFileSync(fullPath, "utf-8");
  // EJSON parses MongoDB extended JSON ($oid -> ObjectId, $date -> Date).
  const parsed = EJSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error(`Expected an array in ${file}`);
  }
  return parsed;
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("❌ MONGODB_URI is not set in .env");
    process.exit(1);
  }

  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = process.env.MONGODB_DB ? client.db(process.env.MONGODB_DB) : client.db();
    console.log(`✅ Connected to MongoDB (db: "${db.databaseName}")\n`);

    for (const { file, collection } of SEED_MAP) {
      let docs;
      try {
        docs = loadJson(file);
      } catch (err) {
        console.error(`⚠️  Skipping "${collection}" — ${err.message}`);
        continue;
      }

      const col = db.collection(collection);

      const deleted = await col.deleteMany({});
      console.log(`🧹 ${collection}: wiped ${deleted.deletedCount} existing document(s)`);

      if (docs.length === 0) {
        console.log(`   (no documents in ${file} to insert)\n`);
        continue;
      }

      const inserted = await col.insertMany(docs, { ordered: false });
      console.log(`🌱 ${collection}: inserted ${inserted.insertedCount} document(s)\n`);
    }

    console.log("✅ Database seeding complete.");
  } catch (err) {
    console.error("❌ Seeding failed:", err);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

main();
