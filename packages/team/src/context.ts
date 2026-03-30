import { context } from "@arcote.tech/arc";
import { usePlatformScope } from "@arcote.tech/platform";
import { Team } from "./parts/team/aggregate";
import { TeamMember } from "./parts/member/aggregate";
import { TournamentEntry } from "./parts/tournament-entry/aggregate";

export const teamContext = context([
  Team,
  TeamMember,
  TournamentEntry,
]);

export const useTeamScope = () => usePlatformScope(teamContext, "user");
