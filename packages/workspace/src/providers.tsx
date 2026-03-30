import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@arcote.tech/arc-auth";
import {
  usePlatformScope,
  useArcNavigate,
  useArcRoute,
} from "@arcote.tech/platform";
import { context, useWorkspaceScope, workspaceId as workspaceIdFactory, workspaceMemberId } from "./context";
import type { $type } from "@arcote.tech/arc";

type WorkspaceId = $type<typeof workspaceIdFactory>;

interface WorkspaceContextType {
  workspaceToken: string | null;
  workspaceId: WorkspaceId | null;
  role: string | null;
  type: string | null;
  isOwner: boolean;
  isLoading: boolean;
  isCreating: boolean;
  workspaces: WorkspaceInfo[];
  switchWorkspace: (memberId: string) => Promise<void>;
  createWorkspace: (params: { name: string; type: string }) => Promise<void>;
}

export interface WorkspaceInfo {
  _id: string;
  workspaceId: WorkspaceId;
  workspaceName: string;
  workspaceType: string;
  role: string;
}

const WorkspaceContext = createContext<WorkspaceContextType | null>(null);

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx)
    throw new Error(
      "useWorkspace must be used within WorkspaceProviderWrapper",
    );
  return ctx;
}

export function WorkspaceProviderWrapper({
  children,
}: {
  children: ReactNode;
}) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <>{children}</>;
  }

  return <WorkspaceProviderInner>{children}</WorkspaceProviderInner>;
}

function WorkspaceProviderInner({ children }: { children: ReactNode }) {
  const scope = useWorkspaceScope();
  const workspaceScope = usePlatformScope(context, "workspace");

  const [members, loading] = scope
    .useQuery()
    .creatorWorkspaceMembers.getAll();
  const commands = scope.useMutation();

  const navigate = useArcNavigate();
  const path = useArcRoute();

  const [workspaceToken, setWorkspaceToken] = useState<string | null>(null);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<WorkspaceId | null>(
    () => {
      const stored = localStorage.getItem("lastWorkspaceId");
      return stored ? workspaceIdFactory.parse(stored) : null;
    },
  );
  const [isSwitching, setIsSwitching] = useState(false);
  const [pendingWorkspaceId, setPendingWorkspaceId] = useState<WorkspaceId | null>(
    null,
  );

  const workspaces: WorkspaceInfo[] = (members ?? []).map((m) => ({
    _id: m._id,
    workspaceId: m.workspaceId,
    workspaceName: m.workspaceName,
    workspaceType: m.workspaceType,
    role: m.role,
  }));

  const activeWorkspace = workspaces.find(
    (w) => w.workspaceId === activeWorkspaceId,
  );

  const doSwitch = useCallback(
    async (memberId: string) => {
      setIsSwitching(true);
      const result = await commands.creatorWorkspaceMembers.switchWorkspace({
        workspaceMemberId: workspaceMemberId.parse(memberId),
      });
      if (result?.token) {
        setWorkspaceToken(result.token);
        const ws = workspaces.find((w) => w._id === memberId);
        if (ws) {
          setActiveWorkspaceId(ws.workspaceId);
          localStorage.setItem("lastWorkspaceId", ws.workspaceId);
        }
        workspaceScope.setToken(result.token);
      }
      setIsSwitching(false);
    },
    [commands, workspaces, workspaceScope],
  );

  // Watch for pending workspace appearing in query results after creation
  useEffect(() => {
    if (!pendingWorkspaceId) return;
    const member = workspaces.find((w) => w.workspaceId === pendingWorkspaceId);
    if (member) {
      doSwitch(member._id);
      setPendingWorkspaceId(null);
    }
  }, [pendingWorkspaceId, workspaces, doSwitch]);

  const createWorkspace = useCallback(
    async (params: { name: string; type: string }) => {
      const { workspaceId, token } = await commands.creatorWorkspaces.create(
        params,
      );
      // Set workspace token immediately — scope is usable right away
      workspaceScope.setToken(token);
      localStorage.setItem("lastWorkspaceId", workspaceId);
      setWorkspaceToken(token);
      setActiveWorkspaceId(workspaceId);
      // Wait for query to reflect the new member, then switch properly
      setPendingWorkspaceId(workspaceId);
    },
    [commands, workspaceScope],
  );

  // Auto-switch when workspaces load
  useEffect(() => {
    if (loading || workspaces.length === 0 || isSwitching || pendingWorkspaceId)
      return;
    if (activeWorkspace && workspaceToken) return;
    const lastId = localStorage.getItem("lastWorkspaceId");
    const target =
      workspaces.find((w) => w.workspaceId === lastId) ?? workspaces[0];
    if (target) doSwitch(target._id);
  }, [loading, workspaces.length]);

  // Redirect to create-workspace when no workspaces
  useEffect(() => {
    if (loading || !members) return;
    if (
      workspaces.length === 0 &&
      !pendingWorkspaceId &&
      path !== "/create-workspace" &&
      !path.startsWith("/invite/")
    ) {
      navigate("/create-workspace");
    }
  }, [loading, members, workspaces.length, pendingWorkspaceId, path, navigate]);

  return (
    <WorkspaceContext.Provider
      value={{
        workspaceToken,
        workspaceId: activeWorkspace?.workspaceId ?? activeWorkspaceId,
        role: activeWorkspace?.role ?? null,
        type: activeWorkspace?.workspaceType ?? null,
        isOwner: activeWorkspace?.role === "owner",
        isLoading: loading || isSwitching,
        isCreating: !!pendingWorkspaceId,
        workspaces,
        switchWorkspace: doSwitch,
        createWorkspace,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}
