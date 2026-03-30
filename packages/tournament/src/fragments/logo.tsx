import { Trans } from "@arcote.tech/platform";
import { Tooltip } from "@arcote.tech/arc-ds";

export function Logo() {
  return (
    <Tooltip
      content={<Trans>Turnieje Koszykarskie</Trans>}
      side="bottom"
    >
      <img
        src="/logo.png"
        alt="TK"
        className="size-8 rounded-md object-contain"
      />
    </Tooltip>
  );
}
