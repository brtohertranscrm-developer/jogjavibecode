import { useRouter } from "@tanstack/react-router";
import { Check, ExternalLink, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { PendingResourceItem } from "@/lib/actions/resources";
import {
  approveResourceFn,
  rejectResourceFn,
} from "@/lib/actions/resources.functions";

export interface ResourcesApprovalBoardProps {
  error?: string;
  resources: PendingResourceItem[];
}

export default function ResourcesApprovalPage({
  resources,
  error,
}: ResourcesApprovalBoardProps) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="text-destructive">Failed to load pending resources</div>
        <div className="text-muted-foreground mt-1 text-sm">{error}</div>
      </div>
    );
  }

  const handleApprove = async (
    resourceId: string,
    curationStatus: "verified" | "community_pick"
  ) => {
    setBusyId(resourceId);
    try {
      const result = await approveResourceFn({
        data: { resourceId, curationStatus },
      });
      if (!result.success) {
        toast.error(result.error || "Failed to approve resource");
        return;
      }
      toast.success("Resource approved");
      await router.invalidate();
    } catch {
      toast.error("Failed to approve resource");
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (resourceId: string) => {
    setBusyId(resourceId);
    try {
      const result = await rejectResourceFn({ data: { resourceId } });
      if (!result.success) {
        toast.error(result.error || "Failed to reject resource");
        return;
      }
      toast.success("Resource rejected");
      await router.invalidate();
    } catch {
      toast.error("Failed to reject resource");
    } finally {
      setBusyId(null);
    }
  };

  if (resources.length === 0) {
    return (
      <div className="border-border rounded-lg border border-dashed p-10 text-center">
        <p className="text-muted-foreground text-sm">
          No pending resources waiting for review.
        </p>
      </div>
    );
  }

  return (
    <div className="border-border overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Pricing</TableHead>
            <TableHead>Submitted By</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {resources.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="max-w-xs">
                <div className="font-medium">{item.name}</div>
                <div className="text-muted-foreground line-clamp-2 text-xs">
                  {item.description}
                </div>
                <a
                  className="text-primary mt-1 inline-flex items-center gap-1 text-xs hover:underline"
                  href={item.url}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {item.url}
                  <ExternalLink className="size-3" />
                </a>
              </TableCell>
              <TableCell>
                <Badge variant="secondary">{item.category}</Badge>
              </TableCell>
              <TableCell>
                <Badge variant="outline">{item.pricingModel}</Badge>
              </TableCell>
              <TableCell className="text-muted-foreground text-sm">
                {item.submittedByName || "Unknown"}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    disabled={busyId === item.id}
                    onClick={() => handleApprove(item.id, "verified")}
                    size="sm"
                    variant="default"
                  >
                    <Check className="mr-1 size-3.5" />
                    Verify
                  </Button>
                  <Button
                    disabled={busyId === item.id}
                    onClick={() => handleApprove(item.id, "community_pick")}
                    size="sm"
                    variant="outline"
                  >
                    <Sparkles className="mr-1 size-3.5" />
                    Approve
                  </Button>
                  <Button
                    disabled={busyId === item.id}
                    onClick={() => handleReject(item.id)}
                    size="sm"
                    variant="destructive"
                  >
                    <X className="mr-1 size-3.5" />
                    Reject
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
