import { useState } from "react";
import { Trans, useArcParams, useArcNavigate } from "@arcote.tech/platform";
import { Box, Button, Badge, Input, Separator } from "@arcote.tech/arc-ds";
import { Settings, UserPlus } from "lucide-react";
import { useTournamentScope } from "../context";
export default function TournamentDetailPage() {
  const { id } = useArcParams();
  const navigate = useArcNavigate();
  const scope = useTournamentScope();

  const [tournament, loading] = scope.useQuery().tournament.get({ _id: id! });
  const [registrations] = scope.useQuery().registration.getByTournament({ tournamentId: id! });
  const [matches] = scope.useQuery().match.getByTournament({ tournamentId: id! });

  const commands = scope.useMutation();

  const [teamName, setTeamName] = useState("");
  const [registering, setRegistering] = useState(false);

  if (loading) {
    return (
      <p className="p-4 text-sm text-muted-foreground">
        <Trans>Ładowanie...</Trans>
      </p>
    );
  }

  if (!tournament) {
    return (
      <p className="p-4 text-sm text-muted-foreground">
        <Trans>Turniej nie znaleziony</Trans>
      </p>
    );
  }

  const isOrganizer = true; // TODO: compare tournament.organizerId with current user

  const handleRegister = async () => {
    if (!teamName.trim()) return;
    setRegistering(true);
    await commands.registration.register({
      tournamentId: id!,
      teamName: teamName.trim(),
    });
    setTeamName("");
    setRegistering(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">{tournament.name}</h1>
          {tournament.description && (
            <p className="text-sm text-muted-foreground mt-0.5">
              {tournament.description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={tournament.status === "open" ? "default" : "secondary"}>
            {tournament.status}
          </Badge>
          {isOrganizer && (
            <Button
              icon={Settings}
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/tournament/${id}/manage`)}
            />
          )}
        </div>
      </div>

      <Separator />

      {/* Rejestracja drużyny */}
      {tournament.status === "open" && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            <Trans>Zapisz swoją drużynę</Trans>
          </h2>
          <Box className="p-3 flex items-end gap-3">
            <div className="flex-1">
              <Input
                placeholder="Nazwa drużyny"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
              />
            </div>
            <Button
              icon={UserPlus}
              label={<Trans>Zapisz</Trans>}
              size="sm"
              onClick={handleRegister}
              disabled={registering || !teamName.trim()}
            />
          </Box>
        </section>
      )}

      <Separator />

      {/* Zgłoszone drużyny */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          <Trans>Zgłoszone drużyny</Trans> ({registrations?.length ?? 0})
        </h2>
        {(!registrations || registrations.length === 0) ? (
          <p className="text-sm text-muted-foreground">
            <Trans>Brak zgłoszonych drużyn</Trans>
          </p>
        ) : (
          <div className="space-y-2">
            {registrations.map((r) => (
              <Box key={r._id} className="flex items-center justify-between p-3">
                <p className="text-sm font-medium">{r.teamName}</p>
                <Badge variant={r.status === "confirmed" ? "default" : "secondary"}>
                  {r.status}
                </Badge>
              </Box>
            ))}
          </div>
        )}
      </section>

      <Separator />

      {/* Mecze */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          <Trans>Mecze</Trans> ({matches?.length ?? 0})
        </h2>
        {(!matches || matches.length === 0) ? (
          <p className="text-sm text-muted-foreground">
            <Trans>Brak zaplanowanych meczy</Trans>
          </p>
        ) : (
          <div className="space-y-2">
            {matches.map((m) => (
              <Box key={m._id} className="flex items-center justify-between p-3">
                <div className="text-sm">
                  <span className="font-medium">{m.homeTeam}</span>
                  {" vs "}
                  <span className="font-medium">{m.awayTeam}</span>
                </div>
                <div className="flex items-center gap-2">
                  {m.homeScore != null && (
                    <span className="text-sm font-bold">
                      {m.homeScore} : {m.awayScore}
                    </span>
                  )}
                  <Badge variant="secondary">{m.status}</Badge>
                </div>
              </Box>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
