// wahano-insurance/src/routes/admin.users.$id.edit.tsx
//
// /admin/users/:id/edit — edit one user (any role), pre-filled with the values of the user
// that was clicked in the table. The admin can also set a new password here. `:id` is the
// user's _id.
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { UserForm } from "@/components/admin/UserForm";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import {
  getUserById,
  updateUser,
  type AdminUser,
} from "@/services/userService";

export const Route = createFileRoute("/admin/users/$id/edit")({
  component: EditUserPage,
});

function EditUserPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { user: currentAdmin } = useAuth();

  const [user, setUser] = useState<AdminUser | null>(null);
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    setIsLoading(true);
    setLoadError("");

    getUserById(id)
      .then((data) => {
        if (!cancelled) setUser(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : "Failed to load the user.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-3">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="-ml-3 text-muted-foreground"
        >
          <Link to="/admin/users">
            <ArrowLeft />
            Back to Users
          </Link>
        </Button>

        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit User</h1>
          <p className="mt-1 text-muted-foreground">
            Update the user&apos;s details or set a new password. Leave the
            password blank to keep the current one.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>User details</CardTitle>
          <CardDescription>
            Change the user&apos;s details, role, status or password.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[0, 1, 2, 3].map((row) => (
                <Skeleton key={row} className="h-10 w-full bg-muted" />
              ))}
            </div>
          ) : loadError || !user ? (
            <Alert variant="destructive">
              <CircleAlert />
              <AlertDescription>
                {loadError || "User not found."}
              </AlertDescription>
            </Alert>
          ) : (
            <UserForm
              key={user._id}
              initialUser={user}
              isSelf={currentAdmin?.id === user._id}
              onSubmit={async (payload) => {
                await updateUser(user._id, payload);
                await navigate({ to: "/admin/users" });
              }}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
