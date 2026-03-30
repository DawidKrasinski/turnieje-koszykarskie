import {
  module,
  page,
  wrapper,
  BlankLayout,
  slot,
} from "@arcote.tech/platform";
import { lazy } from "react";
import {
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
} from "./context";
import { WorkspaceProviderWrapper } from "./providers";
import { WorkspaceSelector } from "./workspace-selector";

const CreateWorkspacePage = lazy(() => import("./create-workspace-page"));
const SettingsPage = lazy(() => import("./settings-page"));
const AcceptInvitationPage = lazy(() => import("./accept-invitation-page"));

export const workspace = module("workspace")
  .context(context, "user")
  .private([
    wrapper(WorkspaceProviderWrapper, { order: 50 }),
    page("/create-workspace", CreateWorkspacePage, { layout: BlankLayout }),
    page("/workspace/settings", SettingsPage, { nav: false }),
    page("/invite/:token", AcceptInvitationPage, {
      layout: BlankLayout,
      nav: false,
    }),

    slot("toolbar-left", WorkspaceSelector),
  ])
  .build({
    ids: { workspaceId, workspaceMemberId, workspaceInvitationId },
    tokens: { workspaceToken },
    aggregates: { Workspace, WorkspaceMember, WorkspaceInvitation },
    types,
    isOwner,
    isMember,
    isType,
  });

export type Workspace = typeof workspace;
export { useWorkspaceScope } from "./context";
export { useWorkspace } from "./providers";
export type { WorkspaceInfo } from "./providers";
