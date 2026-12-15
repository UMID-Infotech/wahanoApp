//
// "Accounts" page body for on-role and off-role agents: the bank accounts / UPI ids where the
// agent wants to receive their commission. Many accounts can be added, and one of them is the
// active account (the one the admin pays when a withdrawal is requested).
import { CircleAlert, CircleCheck, Landmark, Smartphone } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import {
  addAccount,
  deleteAccount,
  getMyAccounts,
  setActiveAccount,
  type AccountType,
  type AgentAccount,
} from "@/features/agent/api/agentPanelService";

interface FormState {
  holderName: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
  upiId: string;
}

const EMPTY_FORM: FormState = {
  holderName: "",
  bankName: "",
  accountNumber: "",
  ifsc: "",
  upiId: "",
};

export function AgentAccountsContent() {
  const [accounts, setAccounts] = useState<AgentAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [type, setType] = useState<AccountType>("bank");
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  const [busyId, setBusyId] = useState("");
  const [accountToDelete, setAccountToDelete] = useState<AgentAccount | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const load = async (): Promise<void> => {
    try {
      setAccounts(await getMyAccounts());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load your accounts.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const setField = (field: keyof FormState, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSaving(true);

    try {
      await addAccount(
        type === "bank"
          ? {
              type,
              holderName: form.holderName,
              bankName: form.bankName,
              accountNumber: form.accountNumber,
              ifsc: form.ifsc,
            }
          : { type, holderName: form.holderName, upiId: form.upiId },
      );

      setForm(EMPTY_FORM);
      setMessage("Account added.");
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not add the account.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleMakeActive = async (account: AgentAccount): Promise<void> => {
    setError("");
    setMessage("");
    setBusyId(account._id);

    try {
      await setActiveAccount(account._id);
      setMessage("Active account updated.");
      await load();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update the active account.",
      );
    } finally {
      setBusyId("");
    }
  };

  const handleConfirmDelete = async (): Promise<void> => {
    if (!accountToDelete) return;

    setError("");
    setMessage("");
    setIsDeleting(true);

    try {
      await deleteAccount(accountToDelete._id);
      setAccountToDelete(null);
      setMessage("Account removed.");
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not remove the account.",
      );
      setAccountToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const hasActive = accounts.some((account) => account.isActive);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Accounts</h1>
        <p className="mt-1 text-muted-foreground">
          Add the bank accounts or UPI ids where you want to receive your
          commission. The{" "}
          <span className="font-medium text-foreground">active</span> account is
          the one you get paid on when you request a withdrawal.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {message && (
        <Alert>
          <CircleCheck />
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      {/* Add account */}
      <Card>
        <CardHeader>
          <CardTitle>Add account</CardTitle>
          <CardDescription>
            Your first account becomes active automatically.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={(event) => void handleSubmit(event)}
            className="space-y-5"
          >
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant={type === "bank" ? "default" : "outline"}
                onClick={() => setType("bank")}
                disabled={isSaving}
              >
                <Landmark />
                Bank account
              </Button>

              <Button
                type="button"
                variant={type === "upi" ? "default" : "outline"}
                onClick={() => setType("upi")}
                disabled={isSaving}
              >
                <Smartphone />
                UPI
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="holderName">
                  {type === "bank" ? "Account holder name" : "Name on UPI"}
                </Label>
                <Input
                  id="holderName"
                  value={form.holderName}
                  onChange={(event) =>
                    setField("holderName", event.target.value)
                  }
                  placeholder="Full name"
                  maxLength={100}
                  required
                  disabled={isSaving}
                />
              </div>

              {type === "bank" ? (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="bankName">Bank name</Label>
                    <Input
                      id="bankName"
                      value={form.bankName}
                      onChange={(event) =>
                        setField("bankName", event.target.value)
                      }
                      placeholder="State Bank of India"
                      maxLength={100}
                      required
                      disabled={isSaving}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="accountNumber">Account number</Label>
                    <Input
                      id="accountNumber"
                      value={form.accountNumber}
                      onChange={(event) =>
                        setField(
                          "accountNumber",
                          event.target.value.replace(/\D/g, ""),
                        )
                      }
                      inputMode="numeric"
                      placeholder="9 to 18 digits"
                      maxLength={18}
                      required
                      disabled={isSaving}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="ifsc">IFSC code</Label>
                    <Input
                      id="ifsc"
                      value={form.ifsc}
                      onChange={(event) =>
                        setField("ifsc", event.target.value.toUpperCase())
                      }
                      placeholder="SBIN0001234"
                      maxLength={11}
                      required
                      disabled={isSaving}
                    />
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="upiId">UPI ID</Label>
                  <Input
                    id="upiId"
                    value={form.upiId}
                    onChange={(event) =>
                      setField("upiId", event.target.value.trim())
                    }
                    placeholder="name@upi"
                    maxLength={170}
                    required
                    disabled={isSaving}
                  />
                </div>
              )}
            </div>

            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Adding..." : "Add account"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* My accounts */}
      <Card>
        <CardHeader>
          <CardTitle>My accounts</CardTitle>

          {!isLoading && accounts.length > 0 && !hasActive && (
            <CardDescription className="text-destructive">
              No account is active. Make one active to be able to request
              withdrawals.
            </CardDescription>
          )}
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1].map((row) => (
                <Skeleton key={row} className="h-10 w-full bg-muted" />
              ))}
            </div>
          ) : accounts.length === 0 ? (
            <div className="flex min-h-32 items-center justify-center rounded-lg border border-dashed">
              <p className="text-sm text-muted-foreground">
                You have not added any account yet.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Holder</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {accounts.map((account) => (
                  <TableRow key={account._id}>
                    <TableCell>
                      <Badge variant="outline">
                        {account.type === "bank" ? "Bank" : "UPI"}
                      </Badge>
                    </TableCell>

                    <TableCell className="font-medium">
                      {account.holderName}
                    </TableCell>

                    <TableCell className="text-muted-foreground">
                      {account.type === "bank" ? (
                        <div className="space-y-0.5">
                          <div>{account.bankName}</div>
                          <div className="font-mono text-xs">
                            {account.accountNumberMasked} · {account.ifsc}
                          </div>
                        </div>
                      ) : (
                        <span className="font-mono text-xs">
                          {account.upiId}
                        </span>
                      )}
                    </TableCell>

                    <TableCell>
                      {account.isActive ? (
                        <Badge>Active</Badge>
                      ) : (
                        <Badge variant="secondary">Inactive</Badge>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center justify-end gap-2 whitespace-nowrap">
                        {!account.isActive && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busyId === account._id}
                            onClick={() => void handleMakeActive(account)}
                          >
                            {busyId === account._id
                              ? "Saving..."
                              : "Make active"}
                          </Button>
                        )}

                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setAccountToDelete(account)}
                        >
                          Remove
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Remove confirmation */}
      <AlertDialog
        open={accountToDelete !== null}
        onOpenChange={(open) =>
          !open && !isDeleting && setAccountToDelete(null)
        }
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this account?</AlertDialogTitle>
            <AlertDialogDescription>
              {accountToDelete?.type === "bank"
                ? `${accountToDelete.bankName} ${accountToDelete.accountNumberMasked}`
                : accountToDelete?.upiId}{" "}
              will be removed. Withdrawals you already requested are not
              affected.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              className="text-paper"
              onClick={() => void handleConfirmDelete()}
              disabled={isDeleting}
            >
              {isDeleting ? "Removing..." : "Yes, remove"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
