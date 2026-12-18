// Called only after possession proof. The store must enforce unique phone numbers
// and atomically return the existing account if another checkout won the race.
export type DriverAccount = {
  id: string;
  role: string;
  blocked: boolean;
  requiresRecovery: boolean;
};

export interface DriverDirectory {
  restricted(phone: string): Promise<boolean>;
  findOrCreate(phone: string): Promise<DriverAccount>;
}

export async function resolveDriver(
  verifyOnce: () => Promise<string | null>,
  directory: DriverDirectory,
) {
  const phone = await verifyOnce();
  if (!phone || !/^[6-9]\d{9}$/.test(phone) || await directory.restricted(phone))
    throw new Error("Verification unavailable");
  const account = await directory.findOrCreate(phone);
  if (account.role !== "driver" || !account.id || account.blocked !== false || account.requiresRecovery !== false)
    throw new Error("Account review required");
  // Identity alone never grants a subscription, approval, badge or session.
  return account.id;
}
