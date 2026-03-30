/// <reference path="../../arc.d.ts" />
import { aggregate, string, date, id, number } from "@arcote.tech/arc";
import { auth } from "@turnieje-koszykarskie/auth";
import { tournamentId } from "../tournament/aggregate";

const { userToken } = auth.tokens;

export const matchId = id("match");

export const Match = aggregate("match", matchId, {
  tournamentId,
  homeTeam: string(),
  awayTeam: string(),
  homeScore: number().optional(),
  awayScore: number().optional(),
  scheduledAt: date().optional(),
  status: string(),
})
  .publicEvent(
    "matchCreated",
    {
      _id: matchId,
      tournamentId,
      homeTeam: string(),
      awayTeam: string(),
      scheduledAt: date().optional(),
    },
    async (ctx, event) => {
      const p = event.payload as any;
      await ctx.set(p._id, {
        tournamentId: p.tournamentId,
        homeTeam: p.homeTeam,
        awayTeam: p.awayTeam,
        homeScore: null,
        awayScore: null,
        scheduledAt: p.scheduledAt ?? null,
        status: "scheduled",
      } as any);
    },
  )

  .publicEvent(
    "scoreUpdated",
    {
      _id: matchId,
      homeScore: number(),
      awayScore: number(),
      status: string().optional(),
    },
    async (ctx, event) => {
      const p = event.payload as any;
      const update: Record<string, unknown> = {
        homeScore: p.homeScore,
        awayScore: p.awayScore,
      };
      if (p.status) update.status = p.status;
      await ctx.modify(p._id, update as any);
    },
  )

  .mutateMethod(
    "createMatch",
    {
      params: {
        tournamentId,
        homeTeam: string(),
        awayTeam: string(),
        scheduledAt: date().optional(),
      },
    },
    ONLY_SERVER &&
      (async (ctx: any, params: any) => {
        const _id = matchId.generate();
        await ctx.matchCreated.emit({
          _id,
          tournamentId: params.tournamentId,
          homeTeam: params.homeTeam,
          awayTeam: params.awayTeam,
          scheduledAt: params.scheduledAt,
        });
        return { matchId: _id };
      }),
  )

  .mutateMethod(
    "updateScore",
    {
      params: {
        _id: matchId,
        homeScore: number(),
        awayScore: number(),
        status: string().optional(),
      },
    },
    ONLY_SERVER &&
      (async (ctx: any, params: any) => {
        await ctx.scoreUpdated.emit(params);
      }),
  )

  .protectBy(userToken, () => ({}))
  .clientQuery("getByTournament", async (ctx, params: { tournamentId: string }) =>
    ctx.$query.find({ where: { tournamentId: params.tournamentId } }),
  );
