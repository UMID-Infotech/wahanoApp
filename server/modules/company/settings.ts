import mongoose from "mongoose";
import type { RequestHandler } from "express";

export const companyCollection = "wahanoAPP";
const singleton = "company";
const emailPattern = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
const existingEmails = () => [
  ...new Set(
    (process.env.WAHANO_ADMIN_EMAILS ?? "")
      .split(",")
      .map((v) => v.trim().toLowerCase())
      .filter((v) => emailPattern.test(v)),
  ),
];
export const initialCompany = () => ({
  brandName: "WAHANO",
  companyName: "Wahano Mobility Solutions Private Limited",
  websiteUrl: "https://wahano.in",
  callingNumber: "+919403891081",
  whatsappNumber: "+919403891081",
  grievanceNumber: "+917505235045",
  supportEmail: "support@wahano.in",
  address: "6/121, Pratap Ganj, Behat Road, Saharanpur-247001",
  cin: "U63122UW2026PTC259730",
  logoUrl: "https://ik.imagekit.io/wahano/branding/logos/wahano-logo-white.svg",
  adminEmails: existingEmails(),
});
type Fields = ReturnType<typeof initialCompany>;
type Record = Fields & {
  _id: string;
  version: number;
  updatedAt: Date;
  updatedBy: string | null;
};
function collection() {
  if (!mongoose.connection.db)
    throw Error("Company settings database unavailable.");
  return mongoose.connection.db.collection<Record>(companyCollection);
}
export async function readCompany() {
  return collection().findOne({ _id: singleton });
}
// Only known settings are initialized. Never overwrite unknown legacy records or saved settings.
export async function initializeCompany() {
  const current = await readCompany();
  if (current)
    return validateCompany(current) && Number.isSafeInteger(current.version)
      ? current
      : null;
  if (await collection().findOne({ _id: { $ne: singleton } })) {
    return null;
  }
  await collection().updateOne(
    { _id: singleton },
    {
      $setOnInsert: {
        ...initialCompany(),
        version: 0,
        updatedAt: new Date(),
        updatedBy: null,
      },
    },
    { upsert: true },
  );
  return readCompany();
}
function publicFields(settings: Fields) {
  const {
    brandName,
    companyName,
    websiteUrl,
    callingNumber,
    whatsappNumber,
    grievanceNumber,
    supportEmail,
    address,
    cin,
    logoUrl,
  } = settings;
  return {
    brandName,
    companyName,
    websiteUrl,
    callingNumber,
    whatsappNumber,
    grievanceNumber,
    supportEmail,
    address,
    cin,
    logoUrl,
  };
}
export async function companyBrand() {
  const row = await readCompany();
  return row && validateCompany(row)
    ? row.brandName
    : initialCompany().brandName;
}
export async function adminRecipients(fallback: string[]) {
  const row = await readCompany();
  return row ? (validateCompany(row)?.adminEmails ?? []) : fallback;
}
export const publicCompany: RequestHandler = async (_req, res) => {
  res.set("Cache-Control", "no-store");
  const record = await readCompany();
  res.json({
    company: publicFields(
      record && validateCompany(record) ? record : initialCompany(),
    ),
  });
};
export const getCompany: RequestHandler = async (_req, res) => {
  res.set("Cache-Control", "private, no-store");
  const record = await initializeCompany();
  if (!record) {
    res.status(409).json({
      message:
        "Existing wahanoAPP records need review before initializing company settings. No data was changed.",
    });
    return;
  }
  res.json({ company: record });
};
function url(value: string, image = false) {
  try {
    const u = new URL(value);
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      (!image ||
        (u.hostname === "ik.imagekit.io" &&
          u.pathname.startsWith("/wahano/"))) &&
      (!image || (!u.search && !u.hash))
    );
  } catch {
    return false;
  }
}
export function validateCompany(body: unknown): Fields | null {
  if (!body || typeof body !== "object") return null;
  const b = body as { [key: string]: unknown };
  const result = {} as Fields;
  for (const [key, max] of Object.entries({
    brandName: 60,
    companyName: 180,
    websiteUrl: 300,
    callingNumber: 25,
    whatsappNumber: 25,
    grievanceNumber: 25,
    supportEmail: 180,
    address: 500,
    cin: 50,
    logoUrl: 500,
  })) {
    const value = b[key];
    if (
      typeof value !== "string" ||
      value.trim().length > max ||
      /[\r\n\x00-\x1f]/.test(value) ||
      (!value.trim() && key !== "cin")
    )
      return null;
    Object.assign(result, { [key]: value.trim() });
  }
  if (
    !url(result.websiteUrl) ||
    !url(result.logoUrl, true) ||
    !emailPattern.test(result.supportEmail)
  )
    return null;
  for (const key of [
    "callingNumber",
    "whatsappNumber",
    "grievanceNumber",
  ] as const) {
    let number = result[key].replace(/[\s()-]/g, "");
    if (/^[6-9]\d{9}$/.test(number)) number = "+91" + number;
    if (!/^\+[1-9]\d{7,14}$/.test(number)) return null;
    result[key] = number;
  }
  if (
    !Array.isArray(b.adminEmails) ||
    b.adminEmails.length > 20 ||
    b.adminEmails.some(
      (v) =>
        typeof v !== "string" || !emailPattern.test(v.trim()) || v.length > 180,
    )
  )
    return null;
  result.adminEmails = [
    ...new Set(b.adminEmails.map((v) => v.trim().toLowerCase())),
  ];
  return result;
}
export const saveCompany: RequestHandler = async (req, res) => {
  res.set("Cache-Control", "private, no-store");
  if (!Number.isSafeInteger(req.body?.version) || req.body.version < 0) {
    res.status(400).json({ message: "Invalid company settings version." });
    return;
  }
  const current = await readCompany();
  if (!current || current.version !== req.body.version) {
    res
      .status(409)
      .json({ message: "Company settings changed. Reload before saving." });
    return;
  }
  if (
    Object.hasOwn(req.body, "adminEmails") &&
    JSON.stringify(req.body.adminEmails) !== JSON.stringify(current.adminEmails)
  ) {
    res
      .status(400)
      .json({ message: "Admin notification emails are read-only." });
    return;
  }
  const fields = validateCompany({
    ...req.body,
    adminEmails: current.adminEmails,
  });
  if (!fields) {
    res.status(400).json({
      message:
        "Check company details, HTTPS/ImageKit URLs, phone numbers and emails.",
    });
    return;
  }
  const updated = await collection().findOneAndUpdate(
    { _id: singleton, version: req.body.version },
    {
      $set: {
        ...publicFields(fields),
        updatedAt: new Date(),
        updatedBy: String(req.user!._id),
      },
      $inc: { version: 1 },
    },
    { returnDocument: "after" },
  );
  if (!updated) {
    res
      .status(409)
      .json({ message: "Company settings changed. Reload before saving." });
    return;
  }
  res.locals.change = {
    target: "Company settings",
    before: { version: req.body.version },
    after: { version: updated.version },
  };
  // Company settings updates do not automatically send notifications.
  res.locals.businessNotice = true;
  res.json({ company: updated });
};
