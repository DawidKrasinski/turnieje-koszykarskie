import { Trans, useArcNavigate } from "@arcote.tech/platform";
import { Box, Button, Badge } from "@arcote.tech/arc-ds";
import { Plus, Trophy } from "lucide-react";
import { useTournamentScope } from "../context";

export default function TournamentListPage() {
  const scope = useTournamentScope();
  const navigate = useArcNavigate();
  const [tournaments, loading] = scope.useQuery().tournament.getAll();

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">
          <Trans>Turnieje</Trans>
        </h1>
        <Button
          icon={Plus}
          label={<Trans>Nowy turniej</Trans>}
          size="sm"
          onClick={() => navigate("/tournament/create")}
        />
      </div>

      {loading && (
        <p className="text-sm text-muted-foreground">
          <Trans>Ładowanie...</Trans>
        </p>
      )}

      {!loading && (!tournaments || tournaments.length === 0) && (
        <Box className="p-8 text-center">
          <Trophy className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">
            <Trans>Nie ma jeszcze żadnych turniejów. Utwórz pierwszy!</Trans>
          </p>
        </Box>
      )}

      <div className="space-y-2">
        {(tournaments ?? []).map((t) => (
          <Box
            key={t._id}
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => navigate(`/tournament/${t._id}`)}
          >
            <div>
              <p className="font-medium">{t.name}</p>
              {t.description && (
                <p className="text-sm text-muted-foreground mt-0.5">
                  {t.description}
                </p>
              )}
            </div>
            <Badge variant={t.status === "open" ? "default" : "secondary"}>
              {t.status}
            </Badge>
          </Box>
        ))}
      </div>
    </div>
  );
}
