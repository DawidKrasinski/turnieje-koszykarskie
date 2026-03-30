import { useState } from "react";
import { Trans, useArcParams, useArcNavigate } from "@arcote.tech/platform";
import { Box, Button, Badge, Input, Separator } from "@arcote.tech/arc-ds";
import { UserPlus, Trash2, ArrowLeft } from "lucide-react";
import { useTeamScope } from "../../context";

export default function TeamDetailPage() {
  const { id } = useArcParams();
  const navigate = useArcNavigate();
  const scope = useTeamScope();

  const [team, loading] = scope.useQuery().team.get({ _id: id! });
  const [members] = scope.useQuery().teamMember.getByTeam({ teamId: id! });
  const commands = scope.useMutation();

  const [playerName, setPlayerName] = useState("");
  const [playerEmail, setPlayerEmail] = useState("");
  const [adding, setAdding] = useState(false);

  if (loading) {
    return (
      <p className="p-4 text-sm text-muted-foreground">
        <Trans>Ładowanie...</Trans>
      </p>
    );
  }

  if (!team) {
    return (
      <p className="p-4 text-sm text-muted-foreground">
        <Trans>Drużyna nie znaleziona</Trans>
      </p>
    );
  }

  const handleAddMember = async () => {
    if (!playerName.trim()) return;
    setAdding(true);
    await commands.teamMember.addMember({
      teamId: id!,
      name: playerName.trim(),
      email: playerEmail.trim() || undefined,
    });
    setPlayerName("");
    setPlayerEmail("");
    setAdding(false);
  };

  const handleRemove = async (memberId: string) => {
    await commands.teamMember.removeMember({ _id: memberId });
  };

  const activeMembers = (members ?? []).filter((m) => m.status === "active");
  const invitedMembers = (members ?? []).filter((m) => m.status === "invited");

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-4">
      <div className="flex items-center gap-3">
        <Button
          icon={ArrowLeft}
          variant="ghost"
          size="sm"
          onClick={() => navigate("/teams")}
        />
        <h1 className="text-lg font-semibold">{team.name}</h1>
      </div>

      <Separator />

      {/* Dodaj gracza */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          <Trans>Dodaj gracza</Trans>
        </h2>
        <Box className="p-3 space-y-3">
          <div className="flex gap-3">
            <Input
              placeholder="Imię gracza"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
            />
            <Input
              placeholder="Email (opcjonalnie — zaproszenie)"
              value={playerEmail}
              onChange={(e) => setPlayerEmail(e.target.value)}
            />
          </div>
          <Button
            icon={UserPlus}
            label={
              playerEmail.trim() ? (
                <Trans>Zaproś gracza</Trans>
              ) : (
                <Trans>Dodaj gracza</Trans>
              )
            }
            size="sm"
            onClick={handleAddMember}
            disabled={adding || !playerName.trim()}
          />
        </Box>
      </section>

      <Separator />

      {/* Aktywni gracze */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          <Trans>Gracze</Trans> ({activeMembers.length})
        </h2>
        {activeMembers.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            <Trans>Brak graczy w drużynie</Trans>
          </p>
        ) : (
          <div className="space-y-2">
            {activeMembers.map((m) => (
              <Box
                key={m._id}
                className="flex items-center justify-between p-3"
              >
                <div>
                  <p className="text-sm font-medium">{m.name}</p>
                  {m.email && (
                    <p className="text-xs text-muted-foreground">{m.email}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={m.role === "owner" ? "default" : "secondary"}>
                    {m.role}
                  </Badge>
                  {m.role !== "owner" && (
                    <Button
                      icon={Trash2}
                      variant="ghost"
                      size="xs"
                      onClick={() => handleRemove(m._id)}
                    />
                  )}
                </div>
              </Box>
            ))}
          </div>
        )}
      </section>

      {/* Zaproszeni */}
      {invitedMembers.length > 0 && (
        <>
          <Separator />
          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              <Trans>Zaproszeni</Trans> ({invitedMembers.length})
            </h2>
            <div className="space-y-2">
              {invitedMembers.map((m) => (
                <Box
                  key={m._id}
                  className="flex items-center justify-between p-3"
                >
                  <div>
                    <p className="text-sm font-medium">{m.name}</p>
                    {m.email && (
                      <p className="text-xs text-muted-foreground">{m.email}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      <Trans>Zaproszony</Trans>
                    </Badge>
                    <Button
                      icon={Trash2}
                      variant="ghost"
                      size="xs"
                      onClick={() => handleRemove(m._id)}
                    />
                  </div>
                </Box>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
