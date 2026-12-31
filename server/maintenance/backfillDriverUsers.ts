//
// ONE-TIME script: creates a user account (role "driver") for every driver who got insured
// BEFORE accounts were created automatically, and links their applications to that account.
// It is NOT run by server.ts — run it manually from the project root:
//
//   npx tsx server/maintenance/backfillDriverUsers.ts --dry-run   (preview only, changes nothing)
//   npx tsx server/maintenance/backfillDriverUsers.ts             (really creates the accounts)
//
// Temporary passwords:
//   - default: every driver gets their OWN random password (safer)
//   - or set one shared password for all:  TEMP_PASSWORD="YourPass@123" npx tsx server/maintenance/backfillDriverUsers.ts
// The passwords are written to  driver-temp-passwords.csv  in the project root so you can give
// them to the drivers. DELETE that file once you have shared them (it contains plain passwords).
//
// Safe to re-run: drivers that already have an account are only linked, never duplicated.
// Cancelled applications are ignored.

import { randomInt } from "node:crypto";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

import mongoose from "mongoose";

import connectDB from "../config/db.js";
import { ROLES, USER_STATUS } from "../constants/roles.js";
import SafarSurakshaApplication, {
  type SafarSurakshaApplicationDocument,
} from "../modules/safar-suraksha/SafarSurakshaApplication.js";
import User from "../modules/users/User.js";

const DRY_RUN = process.argv.includes("--dry-run");
const SHARED_PASSWORD = process.env["TEMP_PASSWORD"]?.trim() ?? "";
const OUTPUT_FILE = resolve(process.cwd(), "driver-temp-passwords.csv");

// No look-alike characters (0/O, 1/l/I) so the password is easy to read out over the phone
const ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";

const makePassword = (): string => {
  if (SHARED_PASSWORD) return SHARED_PASSWORD;

  // 10 random characters + a digit and a capital so it also looks like a normal password
  let password = "";
  for (let i = 0; i < 10; i += 1)
    password += ALPHABET[randomInt(ALPHABET.length)];

  return `${password}${randomInt(10)}A`;
};

const csvCell = (value: string): string => `"${value.replace(/"/g, '""')}"`;

interface Credential {
  name: string;
  email: string;
  phone: string;
  password: string;
}

const backfill = async (): Promise<void> => {
  if (SHARED_PASSWORD && SHARED_PASSWORD.length < 8) {
    throw new Error("TEMP_PASSWORD must be at least 8 characters.");
  }

  await connectDB();

  console.log(DRY_RUN ? "\n*** DRY RUN: nothing will be changed ***\n" : "");

  const applications = await SafarSurakshaApplication.find({
    status: { $ne: "cancelled" },
    $or: [{ user: null }, { user: { $exists: false } }],
  }).sort({ createdAt: 1 });

  // One account per email; the newest application provides the details
  const byEmail = new Map<string, SafarSurakshaApplicationDocument[]>();

  for (const application of applications) {
    const key = application.driver.email.toLowerCase();
    byEmail.set(key, [...(byEmail.get(key) ?? []), application]);
  }

  console.log(`Applications without an account: ${applications.length}`);
  console.log(`Distinct drivers (by email):     ${byEmail.size}\n`);

  const credentials: Credential[] = [];
  let linked = 0;
  let skipped = 0;

  for (const [email, group] of byEmail) {
    const latest = group[group.length - 1] as SafarSurakshaApplicationDocument;
    const { name, phone, licenseNumber } = latest.driver;
    const ids = group.map((application) => application._id);

    const matches = await User.find({ $or: [{ email }, { phone }] });

    // Already has an account with exactly these details -> just link the applications
    const same = matches.length === 1 ? matches[0] : undefined;

    if (
      same &&
      same.role === ROLES.DRIVER &&
      same.email === email &&
      same.phone === phone
    ) {
      if (!DRY_RUN) {
        await SafarSurakshaApplication.updateMany(
          { _id: { $in: ids } },
          { user: same._id },
        );
      }
      linked += group.length;
      console.log(
        `Linked to existing account: ${email} (${group.length} application(s))`,
      );
      continue;
    }

    // The email or mobile belongs to a different account -> leave it for a human to sort out
    if (matches.length > 0) {
      skipped += 1;
      console.warn(
        `SKIPPED (email or mobile already used by another account): ${email} / ${phone}`,
      );
      continue;
    }

    const password = makePassword();

    if (DRY_RUN) {
      console.log(`Would create driver account: ${email} / ${phone}`);
      continue;
    }

    try {
      // The password is hashed by the pre-save hook in the User model
      const user = await User.create({
        name,
        email,
        phone,
        password,
        role: ROLES.DRIVER,
        status: USER_STATUS.ACTIVE,
        driverProfile: { licenseNumber },
      });

      await SafarSurakshaApplication.updateMany(
        { _id: { $in: ids } },
        { user: user._id },
      );

      credentials.push({ name, email, phone, password });
      linked += group.length;
      console.log(`Created driver account: ${email}`);
    } catch (error) {
      skipped += 1;
      console.warn(
        `SKIPPED (could not create ${email}):`,
        error instanceof Error ? error.message : error,
      );
    }
  }

  if (credentials.length > 0) {
    const rows = [
      ["Name", "Email", "Mobile", "Temporary password"].map(csvCell).join(","),
      ...credentials.map((item) =>
        [item.name, item.email, item.phone, item.password]
          .map(csvCell)
          .join(","),
      ),
    ];

    writeFileSync(OUTPUT_FILE, `${rows.join("\n")}\n`, "utf8");

    console.log(`\nTemporary passwords saved to: ${OUTPUT_FILE}`);
    console.log("Share them with the drivers, then DELETE that file.");
  }

  console.log(
    `\nDone. Accounts created: ${credentials.length}, applications linked: ${linked}, drivers skipped: ${skipped}`,
  );
};

backfill()
  .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch(async (error: unknown) => {
    console.error(
      "Backfill failed:",
      error instanceof Error ? error.message : error,
    );
    await mongoose.disconnect();
    process.exit(1);
  });
