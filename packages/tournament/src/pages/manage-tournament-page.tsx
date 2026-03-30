import { useState } from "react";
import { Trans, useArcParams, useArcNavigate } from "@arcote.tech/platform";
import { Box, Button, Badge, Input, Separator } from "@arcote.tech/arc-ds";
import { Plus, ArrowLeft } from "lucide-react";
import { useTournamentScope } from "../context";

export default function ManageTournamentPage() {
  const { id } = useArcParams();
  const navigate = useArcNavigate();
  const scope = useTournamentScope();

  const [tournament, loading] = scope.useQuery().tournament.get({ _id: id! });
  const [registrations] = scope.useQuery().registration.getByTournament({ tournamentId: id! });
  const commands = scope.useMutation();

  const [homeTeam, setHomeTeam] = useState("");
  const [awayTeam, setAwayTeam] = useState("");
  const [creatingMatch, setCreatingMatch] = useState(false);

  if (loading || !tournament) {
    return (
      <p className="p-4 text-sm text-muted-foreground">
        <Trans>Ładowanie...</Trans>
      </p>
    );
  }

  const handleCreateMatch = async () => {
    if (!homeTeam.trim() || !awayTeam.trim()) return;
    setCreatingMatch(true);
    await commands.match.createMatch({
      tournamentId: id!,
      homeTeam: homeTeam.trim(),
      awayTeam: awayTeam.trim(),
    });
    setHomeTeam("");
    setAwayTeam("");
    setCreatingMatch(false);
  };

  const handleConfirmRegistration = async (registrationId: string) => {
    await commands.registration.changeStatus({
      _id: registrationId,
      status: "confirmed",
    });
  };

  const handleRejectRegistration = async (registrationId: string) => {
    await commands.registration.changeStatus({
      _id: registrationId,
      status: "rejected",
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-4">
      <div className="flex items-center gap-3">
        <Button
          icon={ArrowLeft}
          variant="ghost"
          size="sm"
          onClick={() => navigate(`/tournament/${id}`)}
        />
        <h1 className="text-lg font-semibold">
          <Trans>Zarządzaj:</Trans> {tournament.name}
        </h1>
      </div>

      <Separator />

      {/* Zarządzanie zgłoszeniami */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          <Trans>Zgłoszenia drużyn</Trans>
        </h2>
        {(!registrations || registrations.length === 0) ? (
          <p className="text-sm text-muted-foreground">
            <Trans>Brak zgłoszeń</Trans>
          </p>
        ) : (
          <div className="space-y-2">
            {registrations.map((r) => (
              <Box key={r._id} className="flex items-center justify-between p-3">
                <div>
                  <p className="text-sm font-medium">{r.teamName}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={r.status === "confirmed" ? "default" : "secondary"}>
                    {r.status}
                  </Badge>
                  {r.status === "pending" && (
                    <>
                      <Button
                        label={<Trans>Potwierdź</Trans>}
                        size="xs"
                        onClick={() => handleConfirmRegistration(r._id)}
                      />
                      <Button
                        label={<Trans>Odrzuć</Trans>}
                        size="xs"
                        variant="ghost"
                        onClick={() => handleRejectRegistration(r._id)}
                      />
                    </>
                  )}
                </div>
              </Box>
            ))}
          </div>
        )}
      </section>

      <Separator />

      {/* Dodawanie meczu */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          <Trans>Dodaj mecz</Trans>
        </h2>
        <Box className="p-3 space-y-3">
          <div className="flex gap-3">
            <Input
              placeholder="Drużyna gospodarz"
              value={homeTeam}
              onChange={(e) => setHomeTeam(e.target.value)}
            />
            <Input
              placeholder="Drużyna gość"
              value={awayTeam}
              onChange={(e) => setAwayTeam(e.target.value)}
            />
          </div>
          <Button
            icon={Plus}
            label={<Trans>Dodaj mecz</Trans>}
            size="sm"
            onClick={handleCreateMatch}
            disabled={creatingMatch || !homeTeam.trim() || !awayTeam.trim()}
          />
        </Box>
      </section>
    </div>
  );
}
