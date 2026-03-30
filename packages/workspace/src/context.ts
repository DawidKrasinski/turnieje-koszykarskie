import { workspace as createWorkspace } from "@arcote.tech/arc-workspace";
import { usePlatformScope } from "@arcote.tech/platform";
import { auth } from "@turnieje-koszykarskie/auth";

export const {
  context,
  workspaceId,
  workspaceMemberId,
  workspaceInvitationId,
  workspaceToken,
  Workspace,
  WorkspaceMember,
  WorkspaceInvitation,
  types,
  isOwner,
  isMember,
  isType,
} = createWorkspace({
  name: "creator",
  types: ["creator", "marketer", "freelancer"] as const,
  secret: ONLY_SERVER ? process.env.WORKSPACE_TOKEN_SECRET : undefined,
  accountId: auth.ids.userId,
  userToken: auth.tokens.userToken,
}).build();

export const useWorkspaceScope = () => usePlatformScope(context, "user");
export const useWorkspaceTokenScope = () =>
  usePlatformScope(context, "workspace");
