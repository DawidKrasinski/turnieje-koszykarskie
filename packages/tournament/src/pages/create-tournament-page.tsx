import { useState } from "react";
import { Trans, useArcNavigate } from "@arcote.tech/platform";
import { Box, Button, Input } from "@arcote.tech/arc-ds";
import { useTournamentScope } from "../context";

export default function CreateTournamentPage() {
  const scope = useTournamentScope();
  const navigate = useArcNavigate();
  const commands = scope.useMutation();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!name.trim()) return;
    setIsSubmitting(true);
    setError(null);

    try {
      const result = await commands.tournament.create({
        name: name.trim(),
        description: description.trim() || undefined,
      });
      if (result?.tournamentId) {
        navigate(`/tournament/${result.tournamentId}`);
      }
    } catch {
      setError("Wystąpił błąd");
    }
    setIsSubmitting(false);
  };

  return (
    <div className="max-w-md mx-auto py-8">
      <Box layout={false} className="p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">
            <Trans>Utwórz turniej</Trans>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            <Trans>Podaj dane nowego turnieju</Trans>
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <Input
              placeholder="Nazwa turnieju"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <Input
              placeholder="Opis (opcjonalnie)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button
            label={
              isSubmitting ? (
                <Trans>Tworzenie...</Trans>
              ) : (
                <Trans>Utwórz turniej</Trans>
              )
            }
            onClick={handleSubmit}
            disabled={isSubmitting || !name.trim()}
            className="w-full"
          />
        </div>
      </Box>
    </div>
  );
}
