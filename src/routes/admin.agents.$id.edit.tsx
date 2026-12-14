// wahano-insurance/src/routes/admin.agents.$id.edit.tsx
//
// /admin/agents/:id/edit — same form as "Add Agent", pre-filled with the values of the agent
// that was clicked in the table. `:id` is the agent's User _id.
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { AgentForm } from "@/components/admin/AgentForm";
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
import {
  getAgentById,
  updateAgent,
  type AdminAgent,
} from "@/services/agentService";

export const Route = createFileRoute("/admin/agents/$id/edit")({
  component: EditAgentPage,
});

function EditAgentPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();

  const [agent, setAgent] = useState<AdminAgent | null>(null);
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    setIsLoading(true);
    setLoadError("");

    getAgentById(id)
      .then((data) => {
        if (!cancelled) setAgent(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : "Failed to load the agent.",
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
          <Link to="/admin/agents">
            <ArrowLeft />
            Back to Agents
          </Link>
        </Button>

        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Agent</h1>
          <p className="mt-1 text-muted-foreground">
            Update the agent&apos;s details and coupon. Leave the password blank
            to keep the current one.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Agent details</CardTitle>
          <CardDescription>
            Change the agent&apos;s details, role or status.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[0, 1, 2, 3].map((row) => (
                <Skeleton key={row} className="h-10 w-full bg-muted" />
              ))}
            </div>
          ) : loadError || !agent ? (
            <Alert variant="destructive">
              <CircleAlert />
              <AlertDescription>
                {loadError || "Agent not found."}
              </AlertDescription>
            </Alert>
          ) : (
            <AgentForm
              key={agent._id}
              mode="edit"
              initialAgent={agent}
              onSubmit={async (payload) => {
                await updateAgent(agent._id, payload);
                await navigate({ to: "/admin/agents" });
              }}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
