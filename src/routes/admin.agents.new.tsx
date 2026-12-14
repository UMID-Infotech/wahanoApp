// wahano-insurance/src/routes/admin.agents.new.tsx
//
// /admin/agents/new — admin form to add an agent. The form itself lives in
// src/components/admin/AgentForm.tsx (shared with the edit page).
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { AgentForm } from "@/components/admin/AgentForm";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createAgent } from "@/services/agentService";

export const Route = createFileRoute("/admin/agents/new")({
  component: AddAgentPage,
});

function AddAgentPage() {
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
          <Link to="/admin/agents">
            <ArrowLeft />
            Back to Agents
          </Link>
        </Button>

        <div>
          <h1 className="text-3xl font-bold tracking-tight">Add Agent</h1>
          <p className="mt-1 text-muted-foreground">
            Create an on-role or off-role agent together with their coupon. New
            agents and coupons are active by default.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Agent details</CardTitle>
          <CardDescription>
            Fill in the agent&apos;s details and choose a role.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <AgentForm
            mode="create"
            onSubmit={async (payload) => {
              // Password is always present when adding (the form requires it)
              await createAgent({
                ...payload,
                password: payload.password ?? "",
              });
              await navigate({ to: "/admin/agents" });
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
