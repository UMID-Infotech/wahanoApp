//
// /admin/agents/new — admin form to add an agent. The form itself lives in
// apps/web/src/features/admin/components/AgentForm.tsx (shared with the edit page).
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { AgentForm } from "@/features/admin/components/AgentForm";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { createAgent } from "@/shared/api/agentService";

export const Route = createFileRoute("/admin/agents/new")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { partner?: "off_role_agent" | "on_role_agent" } => ({
    partner:
      search["partner"] === "off_role_agent"
        ? "off_role_agent"
        : "on_role_agent",
  }),
  component: AddAgentPage,
});

function AddAgentPage() {
  const { partner = "on_role_agent" } = Route.useSearch();
  const franchise = partner === "off_role_agent";
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-3">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="-ml-3 text-muted-foreground"
        >
          <Link to={franchise ? "/admin/franchises" : "/admin/agents"}>
            <ArrowLeft />
            Back to {franchise ? "Franchises" : "Agents"}
          </Link>
        </Button>

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Add {franchise ? "franchise" : "agent"}
          </h1>
          <p className="mt-1 text-muted-foreground">
            Create a partner account and its coupon. Both are active by default.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Partner details</CardTitle>
          <CardDescription>
            Fill in the agent&apos;s details and choose a role.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <AgentForm
            mode="create"
            defaultRole={partner}
            onSubmit={async (payload) => {
              // Password is always present when adding (the form requires it)
              await createAgent({
                ...payload,
                password: payload.password ?? "",
              });
              await navigate({
                to:
                  payload.role === "off_role_agent"
                    ? "/admin/franchises"
                    : "/admin/agents",
              });
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
