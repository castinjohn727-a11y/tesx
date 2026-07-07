/**
 * setup-admin.mjs
 *
 * Interactive admin provisioning:
 *   1. Prompts for an admin email + password (password input is masked).
 *   2. Deletes any existing super_admin account(s).
 *   3. Creates a fresh super_admin with the supplied credentials.
 *
 * Usage:
 *   npm run setup:admin
 *
 * Env (.env):
 *   MONGODB_URI   (required)  full connection string
 *   MONGODB_DB    (optional)  override database name if not present in the URI
 *
 * NOTE: Passwords are stored in PLAIN TEXT to match the existing auth flow.
 */

import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

import { MongoClient } from "mongodb";
import dotenv from "dotenv";
import readline from "readline";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Prompt the user for input. When { hidden: true } the typed characters are
 * masked with asterisks (basic, cross-platform masking).
 */
function prompt(query, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });

    if (!hidden) {
      rl.question(query, (value) => {
        rl.close();
        resolve(value.trim());
      });
      return;
    }

    const onData = () => {
      // Redraw the prompt with masked characters on every keystroke.
      const masked = "*".repeat(rl.line.length);
      readline.clearLine(process.stdout, 0);
      readline.cursorTo(process.stdout, 0);
      process.stdout.write(query + masked);
    };

    process.stdin.on("data", onData);
    rl.question(query, (value) => {
      process.stdin.removeListener("data", onData);
      rl.close();
      process.stdout.write("\n");
      resolve(value.trim());
    });
  });
}

function generateReferralCode() {
  return "ADMIN" + Math.random().toString(36).slice(2, 8).toUpperCase();
}

function buildAdminDoc(email, password) {
  const now = new Date();
  return {
    // Identity
    firstName: "Super",
    lastName: "Admin",
    email: email.toLowerCase(),
    password, // plain text per existing auth flow
    gender: "N/A",
    dob: now,
    country: "Global",
    currency: "USD",
    phone: "0000000000",

    // Financial metrics (schema defaults)
    totalBalance: 0,
    totalProfit: 0,
    totalInvested: 0,
    activePlans: 0,

    // Status & progression
    tierLevel: 1,
    role: "super_admin",
    accountStatus: "active",

    // KYC
    kycStatus: "unverified",
    kycDocuments: [],
    kycFrontImage: "",
    kycBackImage: "",

    // Fees
    withdrawalFee: 0,
    upgradeFee: 0,
    signalFee: 0,

    // Referral
    referralCode: generateReferralCode(),
    referredBy: null,
    referralEarnings: 0,
    referralCount: 0,

    // Timestamps
    createdAt: now,
    updatedAt: now,
  };
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("❌ MONGODB_URI is not set in .env");
    process.exit(1);
  }

  console.log("=== Admin Setup ===\n");

  const email = await prompt("Admin email: ");
  if (!EMAIL_RE.test(email)) {
    console.error("❌ Invalid email address.");
    process.exit(1);
  }

  const password = await prompt("Admin password: ", { hidden: true });
  if (!password || password.length < 6) {
    console.error("❌ Password must be at least 6 characters.");
    process.exit(1);
  }

  const confirm = await prompt("Confirm password: ", { hidden: true });
  if (password !== confirm) {
    console.error("❌ Passwords do not match.");
    process.exit(1);
  }

  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = process.env.MONGODB_DB ? client.db(process.env.MONGODB_DB) : client.db();
    const users = db.collection("users");

    console.log(`\n✅ Connected to MongoDB (db: "${db.databaseName}")`);

    const deleted = await users.deleteMany({ role: "super_admin" });
    console.log(`🧹 Removed ${deleted.deletedCount} existing super_admin account(s)`);

    const doc = buildAdminDoc(email, password);
    const result = await users.insertOne(doc);
    console.log(`✅ Created super_admin: ${doc.email} (id: ${result.insertedId})`);
  } catch (err) {
    console.error("❌ Admin setup failed:", err);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

main();
