/// <reference path="../../arc.d.ts" />
import { aggregate, string, date, id } from "@arcote.tech/arc";
import { auth } from "@turnieje-koszykarskie/auth";
import { tournamentId } from "../tournament/aggregate";

const { userId } = auth.ids;
const { userToken } = auth.tokens;

export const registrationId = id("registration");

export const Registration = aggregate("registration", registrationId, {
  tournamentId,
  teamName: string().minLength(1).maxLength(100),
  captainId: userId,
  registeredAt: date(),
  status: string(),
})
  .publicEvent(
    "teamRegistered",
    {
      _id: registrationId,
      tournamentId,
      teamName: string(),
      captainId: userId,
    },
    async (ctx, event) => {
      const p = event.payload as any;
      await ctx.set(p._id, {
        tournamentId: p.tournamentId,
        teamName: p.teamName,
        captainId: p.captainId,
        registeredAt: event.createdAt,
        status: "pending",
      } as any);
    },
  )

  .publicEvent(
    "registrationStatusChanged",
    {
      _id: registrationId,
      status: string(),
    },
    async (ctx, event) => {
      const p = event.payload as any;
      await ctx.modify(p._id, { status: p.status } as any);
    },
  )

  .mutateMethod(
    "register",
    {
      params: {
        tournamentId,
        teamName: string().minLength(1).maxLength(100),
      },
    },
    ONLY_SERVER &&
      (async (ctx: any, params: any) => {
        const _id = registrationId.generate();
        const captainId = ctx.$auth.params.accountId;
        await ctx.teamRegistered.emit({
          _id,
          tournamentId: params.tournamentId,
          teamName: params.teamName,
          captainId,
        });
        return { registrationId: _id };
      }),
  )

  .mutateMethod(
    "changeStatus",
    {
      params: {
        _id: registrationId,
        status: string(),
      },
    },
    ONLY_SERVER &&
      (async (ctx: any, params: any) => {
        await ctx.registrationStatusChanged.emit({
          _id: params._id,
          status: params.status,
        });
      }),
  )

  .protectBy(userToken, () => ({}))
  .clientQuery("getByTournament", async (ctx, params: { tournamentId: string }) =>
    ctx.$query.find({ where: { tournamentId: params.tournamentId } }),
  )
  .clientQuery("getMine", async (ctx) => ctx.$query.find({}));
