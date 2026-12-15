//
// /admin/agents/:id/edit — same form as "Add Agent", pre-filled with the values of the agent
// that was clicked in the table. `:id` is the agent's User _id.
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { AgentForm } from "@/features/admin/components/AgentForm";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  getAgentById,
  updateAgent,
  type AdminAgent,
} from "@/shared/api/agentService";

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
          <Link
            to={
              agent?.role === "off_role_agent"
                ? "/admin/franchises"
                : "/admin/agents"
            }
          >
            <ArrowLeft />
            Back to {agent?.role === "off_role_agent" ? "Franchises" : "Agents"}
          </Link>
        </Button>

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Edit {agent?.role === "off_role_agent" ? "franchise" : "agent"}
          </h1>
          <p className="mt-1 text-muted-foreground">
            Update the partner&apos;s details and coupon. Leave the password
            blank to keep the current one.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Partner details</CardTitle>
          <CardDescription>
            Change the partner&apos;s details, role or status.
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
                await navigate({
                  to:
                    payload.role === "off_role_agent"
                      ? "/admin/franchises"
                      : "/admin/agents",
                });
              }}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
