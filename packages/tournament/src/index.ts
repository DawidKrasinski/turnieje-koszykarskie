import { module, page, slot } from "@arcote.tech/platform";
import { Trophy } from "lucide-react";
import { lazy } from "react";
import { tournamentContext } from "./context";
import { tournamentId } from "./parts/tournament/aggregate";
import { registrationId } from "./parts/registration/aggregate";
import { matchId } from "./parts/match/aggregate";
import { Logo } from "./fragments/logo";
import { MainNav } from "./fragments/main-nav";
import { UserMenu } from "./fragments/user-menu";

const TournamentListPage = lazy(() => import("./pages/tournament-list-page"));
const CreateTournamentPage = lazy(() => import("./pages/create-tournament-page"));
const TournamentDetailPage = lazy(() => import("./pages/tournament-detail-page"));
const ManageTournamentPage = lazy(() => import("./pages/manage-tournament-page"));

export const tournament = module("tournament")
  .context(tournamentContext, "user")
  .private([
    page("/", TournamentListPage, {
      id: "tournament-list",
      icon: Trophy,
      label: "Turnieje",
      tooltip: "Przeglądaj i zarządzaj turniejami",
      order: 0,
    }),
    page("/tournament/create", CreateTournamentPage, { nav: false }),
    page("/tournament/:id", TournamentDetailPage, { nav: false }),
    page("/tournament/:id/manage", ManageTournamentPage, { nav: false }),

    slot("toolbar-left", Logo),
    slot("toolbar-center", MainNav),
    slot("toolbar-right", UserMenu),
  ])
  .build({
    ids: { tournamentId, registrationId, matchId },
  });

export type TournamentModule = typeof tournament;
export { useTournamentScope } from "./context";
