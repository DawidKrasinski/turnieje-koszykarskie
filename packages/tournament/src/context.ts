import { context } from "@arcote.tech/arc";
import { usePlatformScope } from "@arcote.tech/platform";
import { Tournament } from "./parts/tournament/aggregate";
import { Registration } from "./parts/registration/aggregate";
import { Match } from "./parts/match/aggregate";

export const tournamentContext = context([
  Tournament,
  Registration,
  Match,
]);

export const useTournamentScope = () => usePlatformScope(tournamentContext, "user");
