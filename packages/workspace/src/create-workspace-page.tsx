import { useState } from "react";
import { Trans, useArcNavigate } from "@arcote.tech/platform";
import { types as workspaceTypes } from "./context";
import { useWorkspace } from "./providers";
import { Box, Button, Input } from "@arcote.tech/arc-ds";
import { Briefcase, Palette, Users } from "lucide-react";

const typeIcons: Record<string, typeof Briefcase> = {
  creator: Palette,
  marketer: Briefcase,
  freelancer: Users,
};

const typeDescriptions: Record<string, string> = {
  creator: "Twórz treści, kursy i materiały edukacyjne",
  marketer: "Zarządzaj kampaniami i strategiami marketingowymi",
  freelancer: "Organizuj projekty i współpracę z klientami",
};

export default function CreateWorkspacePageWrapper() {
  const { createWorkspace } = useWorkspace();
  const navigate = useArcNavigate();

  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!selectedType || !name.trim()) return;
    setIsSubmitting(true);
    setError(null);

    try {
      await createWorkspace({ name: name.trim(), type: selectedType });
      navigate("/pricing");
    } catch {
      setError("Network error");
    }
    setIsSubmitting(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Box layout={false} className="w-full max-w-md p-6">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold">
            <Trans>Utwórz swój workspace</Trans>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            <Trans>Wybierz typ i nazwę dla swojego workspace</Trans>
          </p>
        </div>

        <div className="mb-4 flex flex-col gap-2">
          {workspaceTypes.map((t) => {
            const Icon = typeIcons[t] ?? Briefcase;
            const isSelected = selectedType === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedType(t)}
                className={`flex items-center gap-3 rounded-lg border-2 p-3 text-left transition-colors ${
                  isSelected
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground/30"
                }`}
              >
                <Icon className="size-5 shrink-0 opacity-70" />
                <div>
                  <p className="text-sm font-medium capitalize">{t}</p>
                  {typeDescriptions[t] && (
                    <p className="text-xs text-muted-foreground">
                      <Trans>{typeDescriptions[t]}</Trans>
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mb-4">
          <Input
            placeholder="Nazwa workspace"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {error && <p className="mb-3 text-sm text-destructive">{error}</p>}

        <Button
          label={
            isSubmitting ? (
              <Trans>Tworzenie...</Trans>
            ) : (
              <Trans>Utwórz workspace</Trans>
            )
          }
          onClick={handleSubmit}
          disabled={isSubmitting || !selectedType || !name.trim()}
          className="w-full"
        />
      </Box>
    </div>
  );
}
