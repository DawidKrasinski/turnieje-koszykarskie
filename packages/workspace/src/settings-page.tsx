import { Trans, useArcNavigate } from "@arcote.tech/platform";
import {
  Box,
  Button,
  Badge,
  Separator,
  TextField,
} from "@arcote.tech/arc-ds";
import {
  Settings,
  Copy,
  Check,
  Trash2,
  UserMinus,
  AlertTriangle,
  Link,
  Plus,
} from "lucide-react";
import { useState, useCallback } from "react";
import { useWorkspaceScope, useWorkspaceTokenScope } from "./context";
import { useWorkspace } from "./providers";

export default function SettingsPage() {
  const {
    workspaceId,
    workspaces,
    isOwner,
    type: workspaceType,
  } = useWorkspace();
  const scope = useWorkspaceScope();
  const navigate = useArcNavigate();
  const commands = scope.useMutation();

  const currentWorkspace = workspaces.find(
    (w) => w.workspaceId === workspaceId,
  );

  if (!isOwner) {
    navigate("/");
    return null;
  }

  if (!currentWorkspace || !workspaceId) {
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Settings className="h-5 w-5 text-muted-foreground" />
        <h1 className="text-lg font-semibold">
          <Trans>Ustawienia workspace</Trans>
        </h1>
      </div>

      {/* General */}
      <GeneralSection
        workspaceId={workspaceId}
        name={currentWorkspace.workspaceName}
        type={currentWorkspace.workspaceType}
        commands={commands}
      />

      <Separator />

      {/* Members */}
      <MembersSection
        workspaceId={workspaceId}
        commands={commands}
      />

      <Separator />

      {/* Invitations */}
      <InvitationsSection
        workspaceId={workspaceId}
        workspaceName={currentWorkspace.workspaceName}
        workspaceType={currentWorkspace.workspaceType}
        commands={commands}
      />

      <Separator />

      {/* Danger zone */}
      <DangerSection workspaceId={workspaceId} commands={commands} />
    </div>
  );
}

// ─── General ──────────────────────────────────────────────────────

function GeneralSection({
  workspaceId,
  name,
  type,
  commands,
}: {
  workspaceId: string;
  name: string;
  type: string;
  commands: any;
}) {
  const [newName, setNewName] = useState(name);
  const [saving, setSaving] = useState(false);

  const handleRename = async () => {
    if (!newName.trim() || newName === name) return;
    setSaving(true);
    await commands.creatorWorkspaces.rename({
      workspaceId,
      name: newName.trim(),
    });
    setSaving(false);
  };

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        <Trans>Ogólne</Trans>
      </h2>

      <Box className="p-4 space-y-3">
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <TextField
              label={<Trans>Nazwa workspace</Trans>}
              value={newName}
              onChange={(v) => setNewName(v ?? "")}
            />
          </div>
          <Button
            label={<Trans>Zapisz</Trans>}
            size="sm"
            onClick={handleRename}
            disabled={!newName.trim() || newName === name || saving}
          />
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Trans>Typ:</Trans>
          <Badge>{type}</Badge>
        </div>
      </Box>
    </section>
  );
}

// ─── Members ──────────────────────────────────────────────────────

function MembersSection({
  workspaceId,
  commands,
}: {
  workspaceId: string;
  commands: any;
}) {
  const wsScope = useWorkspaceTokenScope();
  const [members] = wsScope.useQuery().creatorWorkspaceMembers.getByWorkspace();
  const currentMembers = members ?? [];

  const handleRemove = async (memberId: string) => {
    await commands.creatorWorkspaceMembers.removeMember({
      workspaceMemberId: memberId,
    });
  };

  const handleChangeRole = async (memberId: string, newRole: string) => {
    await commands.creatorWorkspaceMembers.changeRole({
      workspaceMemberId: memberId,
      role: newRole,
    });
  };

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        <Trans>Członkowie</Trans>
      </h2>

      <div className="space-y-2">
        {currentMembers.map((member: any) => (
          <Box key={member._id} className="flex items-center justify-between p-3">
            <div className="flex items-center gap-3">
              <div>
                <p className="text-sm font-medium">{member.accountId}</p>
                <p className="text-xs text-muted-foreground">
                  <Trans>Dołączył:</Trans>{" "}
                  {new Date(member.joinedAt).toLocaleDateString("pl-PL")}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant={member.role === "owner" ? "default" : "secondary"}
              >
                {member.role}
              </Badge>
              {member.role !== "owner" && (
                <>
                  <Button
                    size="xs"
                    variant="ghost"
                    label={
                      member.role === "member" ? (
                        <Trans>Awansuj</Trans>
                      ) : (
                        <Trans>Degraduj</Trans>
                      )
                    }
                    onClick={() =>
                      handleChangeRole(
                        member._id,
                        member.role === "member" ? "owner" : "member",
                      )
                    }
                  />
                  <Button
                    size="xs"
                    variant="ghost"
                    icon={UserMinus}
                    onClick={() => handleRemove(member._id)}
                  />
                </>
              )}
            </div>
          </Box>
        ))}
      </div>
    </section>
  );
}

// ─── Invitations ──────────────────────────────────────────────────

function InvitationsSection({
  workspaceId,
  workspaceName,
  workspaceType,
  commands,
}: {
  workspaceId: string;
  workspaceName: string;
  workspaceType: string;
  commands: any;
}) {
  const scope = useWorkspaceScope();
  const [invitations] = scope.useQuery().creatorWorkspaceInvitations.getByWorkspace();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [email, setEmail] = useState("");
  const [creating, setCreating] = useState(false);

  const pendingInvitations = (invitations ?? []).filter(
    (inv: any) => inv.workspaceId === workspaceId && inv.status === "pending",
  );

  const handleCreate = async () => {
    if (!email.trim()) return;
    setCreating(true);
    const result = await commands.creatorWorkspaceInvitations.createInvitation({
      workspaceId,
      role: "member",
      workspaceName,
      workspaceType,
      email: email.trim(),
    });
    setCreating(false);

    if (result?.token) {
      const url = `${window.location.origin}/invite/${result.token}`;
      navigator.clipboard.writeText(url);
      setCopiedId("new");
      setTimeout(() => setCopiedId(null), 2000);
    }

    setEmail("");
    setShowForm(false);
  };

  const handleRevoke = async (invitationId: string) => {
    await commands.creatorWorkspaceInvitations.revokeInvitation({
      workspaceInvitationId: invitationId,
    });
  };

  const handleCopy = useCallback((token: string, id: string) => {
    const url = `${window.location.origin}/invite/${token}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }, []);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          <Trans>Zaproszenia</Trans>
        </h2>
        {!showForm && (
          <Button
            size="sm"
            icon={Plus}
            label={<Trans>Zaproś osobę</Trans>}
            onClick={() => setShowForm(true)}
          />
        )}
      </div>

      {/* Invite form */}
      {showForm && (
        <Box className="p-3 space-y-3">
          <TextField
            label={<Trans>Email zaproszonej osoby</Trans>}
            value={email}
            onChange={(v) => setEmail(v ?? "")}
            placeholder="jan@example.com"
          />
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              icon={Plus}
              label={
                copiedId === "new" ? (
                  <Trans>Link skopiowany!</Trans>
                ) : (
                  <Trans>Utwórz i skopiuj link</Trans>
                )
              }
              onClick={handleCreate}
              disabled={!email.trim() || creating}
            />
            <Button
              size="sm"
              variant="ghost"
              label={<Trans>Anuluj</Trans>}
              onClick={() => { setShowForm(false); setEmail(""); }}
            />
          </div>
        </Box>
      )}

      {/* Pending invitations list */}
      {pendingInvitations.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          <Trans>Brak oczekujących zaproszeń</Trans>
        </p>
      ) : (
        <div className="space-y-2">
          {pendingInvitations.map((inv: any) => (
            <Box key={inv._id} className="flex items-center justify-between p-3">
              <div>
                <div className="flex items-center gap-2">
                  <Link className="h-3.5 w-3.5 text-muted-foreground" />
                  <p className="text-sm">{inv.email || inv.token.slice(0, 8) + "..."}</p>
                  <Badge variant="secondary">{inv.role}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  <Trans>Wygasa:</Trans>{" "}
                  {new Date(inv.expiresAt).toLocaleDateString("pl-PL")}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  size="xs"
                  variant="ghost"
                  icon={copiedId === inv._id ? Check : Copy}
                  onClick={() => handleCopy(inv.token, inv._id)}
                />
                <Button
                  size="xs"
                  variant="ghost"
                  icon={Trash2}
                  onClick={() => handleRevoke(inv._id)}
                />
              </div>
            </Box>
          ))}
        </div>
      )}
    </section>
  );
}

// ─── Danger Zone ──────────────────────────────────────────────────

function DangerSection({
  workspaceId,
  commands,
}: {
  workspaceId: string;
  commands: any;
}) {
  const [confirming, setConfirming] = useState(false);
  const navigate = useArcNavigate();

  const handleArchive = async () => {
    await commands.creatorWorkspaces.archive({ workspaceId });
    navigate("/");
    window.location.reload();
  };

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-destructive">
        <Trans>Strefa zagrożenia</Trans>
      </h2>

      <Box className="p-4 border-destructive/20 space-y-3">
        <div>
          <p className="text-sm font-medium">
            <Trans>Archiwizuj workspace</Trans>
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            <Trans>
              Workspace zostanie zarchiwizowany. Dane pozostaną, ale workspace
              nie będzie widoczny dla żadnego członka.
            </Trans>
          </p>
        </div>

        {confirming ? (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="destructive"
              icon={AlertTriangle}
              label={<Trans>Potwierdź archiwizację</Trans>}
              onClick={handleArchive}
            />
            <Button
              size="sm"
              variant="ghost"
              label={<Trans>Anuluj</Trans>}
              onClick={() => setConfirming(false)}
            />
          </div>
        ) : (
          <Button
            size="sm"
            variant="outline"
            icon={AlertTriangle}
            label={<Trans>Archiwizuj</Trans>}
            onClick={() => setConfirming(true)}
          />
        )}
      </Box>
    </section>
  );
}
