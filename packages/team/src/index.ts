import { module, page } from "@arcote.tech/platform";
import { Users } from "lucide-react";
import { lazy } from "react";
import { teamContext } from "./context";
import { teamId } from "./parts/team/aggregate";
import { teamMemberId } from "./parts/member/aggregate";
import { tournamentEntryId } from "./parts/tournament-entry/aggregate";

const TeamListPage = lazy(() => import("./parts/team/team-list-page"));
const CreateTeamPage = lazy(() => import("./parts/team/create-team-page"));
const TeamDetailPage = lazy(() => import("./parts/team/team-detail-page"));

export const team = module("team")
  .context(teamContext, "user")
  .private([
    page("/teams", TeamListPage, {
      id: "teams",
      icon: Users,
      label: "Drużyny",
      tooltip: "Zarządzaj swoimi drużynami",
      order: 10,
    }),
    page("/team/create", CreateTeamPage, { nav: false }),
    page("/team/:id", TeamDetailPage, { nav: false }),
  ])
  .build({
    ids: { teamId, teamMemberId, tournamentEntryId },
  });

export type TeamModule = typeof team;
export { useTeamScope } from "./context";
