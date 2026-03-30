import { Trans } from "@arcote.tech/platform";
import { ChevronDown, Check, Plus, Settings } from "lucide-react";
import { Button, Tooltip } from "@arcote.tech/arc-ds";
import { useToolbarExpand, useArcNavigate } from "@arcote.tech/platform";
import { useWorkspace, type WorkspaceInfo } from "./";

export function WorkspaceSelector() {
  const { workspaces, workspaceId, switchWorkspace, isLoading, isOwner } =
    useWorkspace();
  const navigate = useArcNavigate();
  const { toggle, collapse, expandedId } = useToolbarExpand();
  const isOpen = expandedId === "workspace";

  const handleSelect = async (ws: WorkspaceInfo) => {
    collapse();
    if (ws.workspaceId !== workspaceId) {
      await switchWorkspace(ws._id);
    }
  };

  const selected = workspaces.find((w) => w.workspaceId === workspaceId);
  const displayName =
    selected?.workspaceName ?? (isLoading ? "..." : "Workspace");

  const workspacePanel = (
    <div className="flex flex-col gap-1">
      <p className="mb-1 text-xs font-medium text-muted-foreground">
        <Trans>Wybierz workspace</Trans>
      </p>
      {workspaces.map((ws) => {
        const isActive = ws.workspaceId === workspaceId;
        return (
          <div key={ws._id} className="flex items-center gap-1">
            <div className="flex-1">
              <Button
                icon={isActive ? Check : undefined}
                label={ws.workspaceName}
                variant={isActive ? "secondary" : "ghost"}
                isActive={isActive}
                displayMode="expanded"
                onClick={() => handleSelect(ws)}
              />
            </div>
            {isActive && isOwner && (
              <Button
                icon={Settings}
                variant="ghost"
                size="xs"
                onClick={() => {
                  collapse();
                  navigate("/workspace/settings");
                }}
              />
            )}
          </div>
        );
      })}
      <div className="mt-1 border-t border-border pt-1">
        <Button
          icon={Plus}
          label="Nowy workspace"
          variant="ghost"
          displayMode="expanded"
          onClick={() => {
            collapse();
            navigate("/create-workspace");
          }}
        />
      </div>
    </div>
  );

  return (
    <div className="flex items-center gap-2">
      <Tooltip
        content={<Trans>Twoje centrum tworzenia treści</Trans>}
        side="bottom"
      >
        <img
          src="/logo.png"
          alt="NDT"
          className="size-8 rounded-md object-contain"
        />
      </Tooltip>

      <Tooltip
        content={<Trans>Przełącz między swoimi workspace'ami</Trans>}
        side="bottom"
      >
        <Button
          variant={isOpen ? "secondary" : "ghost"}
          label={displayName}
          displayMode="default"
          right={
            <ChevronDown
              className={`size-3.5 opacity-50 transition-transform ${isOpen ? "rotate-180" : ""}`}
            />
          }
          onClick={() => toggle("workspace", workspacePanel)}
        />
      </Tooltip>
    </div>
  );
}
