// wahano-insurance/src/components/dashboard/RoleDashboard.tsx
//
// Simple placeholder dashboard shared by on_role_agent, off_role_agent and driver.
import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { ROLE_LABELS } from "@/types/auth";

export function RoleDashboard() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-8">
        <span className="font-display text-lg font-extrabold tracking-wide">
          WAHANO <span className="text-primary">{ROLE_LABELS[user.role]}</span>
        </span>

        <Button variant="outline" onClick={logout}>
          <LogOut />
          Logout
        </Button>
      </header>

      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
        <Card className="w-full max-w-lg text-center">
          <CardContent className="py-6">
            <h1 className="text-4xl font-extrabold sm:text-5xl">
              Hello <span className="text-primary">{ROLE_LABELS[user.role]}</span>
            </h1>

            <p className="mt-3 text-xl text-muted-foreground">{user.name}</p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}