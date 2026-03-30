import { useState } from "react";
import { Trans, useArcNavigate } from "@arcote.tech/platform";
import { Box, Button, Input } from "@arcote.tech/arc-ds";
import { useTeamScope } from "../../context";

export default function CreateTeamPage() {
  const scope = useTeamScope();
  const navigate = useArcNavigate();
  const commands = scope.useMutation();

  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!name.trim()) return;
    setIsSubmitting(true);
    setError(null);

    try {
      const result = await commands.team.create({ name: name.trim() });
      if (result?.teamId) {
        // Add creator as owner member
        await commands.teamMember.addMember({
          teamId: result.teamId,
          name: name.trim(),
          role: "owner",
        });
        navigate(`/team/${result.teamId}`);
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
            <Trans>Utwórz drużynę</Trans>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            <Trans>Podaj nazwę nowej drużyny</Trans>
          </p>
        </div>

        <div className="space-y-4">
          <Input
            placeholder="Nazwa drużyny"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button
            label={
              isSubmitting ? (
                <Trans>Tworzenie...</Trans>
              ) : (
                <Trans>Utwórz drużynę</Trans>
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
