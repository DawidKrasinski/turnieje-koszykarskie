/// <reference path="../../arc.d.ts" />
import { aggregate, string, date, id } from "@arcote.tech/arc";
import { auth } from "@turnieje-koszykarskie/auth";
import { teamId } from "../team/aggregate";

const { userId } = auth.ids;

export const tournamentEntryId = id("tournamentEntry");
// Re-export tournamentId type from string for now (tournament module defines the real one)
const tournamentId = id("tournament");

export const TournamentEntry = aggregate("tournamentEntry", tournamentEntryId, {
  tournamentId,
  teamId,
  registeredBy: userId,
  registeredAt: date(),
  status: string(),
})
  .publicEvent(
    "tournamentEntryCreated",
    {
      _id: tournamentEntryId,
      tournamentId,
      teamId,
      registeredBy: userId,
    },
    async (ctx, event) => {
      const p = event.payload as any;
      await ctx.set(p._id, {
        tournamentId: p.tournamentId,
        teamId: p.teamId,
        registeredBy: p.registeredBy,
        registeredAt: event.createdAt,
        status: "pending",
      } as any);
    },
  )

  .publicEvent(
    "tournamentEntryStatusChanged",
    {
      _id: tournamentEntryId,
      status: string(),
    },
    async (ctx, event) => {
      const p = event.payload as any;
      await ctx.modify(p._id, { status: p.status } as any);
    },
  )

  .mutateMethod(
    "enter",
    {
      params: {
        tournamentId,
        teamId,
      },
    },
    ONLY_SERVER &&
      (async (ctx: any, params: any) => {
        const _id = tournamentEntryId.generate();
        const registeredBy = ctx.$auth.params.accountId;
        await ctx.tournamentEntryCreated.emit({
          _id,
          tournamentId: params.tournamentId,
          teamId: params.teamId,
          registeredBy,
        });
        return { tournamentEntryId: _id };
      }),
  )

  .mutateMethod(
    "changeStatus",
    {
      params: {
        _id: tournamentEntryId,
        status: string(),
      },
    },
    ONLY_SERVER &&
      (async (ctx: any, params: any) => {
        await ctx.tournamentEntryStatusChanged.emit({
          _id: params._id,
          status: params.status,
        });
      }),
  )

  .clientQuery("getByTournament", async (ctx, params: { tournamentId: string }) =>
    ctx.$query.find({ where: { tournamentId: params.tournamentId } }),
  )
  .clientQuery("getByTeam", async (ctx, params: { teamId: string }) =>
    ctx.$query.find({ where: { teamId: params.teamId } }),
  );
