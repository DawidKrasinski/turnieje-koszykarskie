/// <reference path="../../arc.d.ts" />
import { aggregate, string, date, id, number } from "@arcote.tech/arc";
import { auth } from "@turnieje-koszykarskie/auth";

const { userId } = auth.ids;
const { userToken } = auth.tokens;

export const tournamentId = id("tournament");

export const Tournament = aggregate("tournament", tournamentId, {
  name: string().minLength(1).maxLength(200),
  description: string().optional(),
  organizerId: userId,
  maxTeams: number().optional(),
  startDate: date().optional(),
  status: string(),
  createdAt: date(),
})
  .publicEvent(
    "tournamentCreated",
    {
      _id: tournamentId,
      name: string(),
      description: string().optional(),
      organizerId: userId,
      maxTeams: number().optional(),
      startDate: date().optional(),
    },
    async (ctx, event) => {
      const p = event.payload as any;
      await ctx.set(p._id, {
        name: p.name,
        description: p.description ?? null,
        organizerId: p.organizerId,
        maxTeams: p.maxTeams ?? null,
        startDate: p.startDate ?? null,
        status: "open",
        createdAt: event.createdAt,
      } as any);
    },
  )

  .publicEvent(
    "tournamentUpdated",
    {
      _id: tournamentId,
      name: string().optional(),
      description: string().optional(),
      maxTeams: number().optional(),
      startDate: date().optional(),
      status: string().optional(),
    },
    async (ctx, event) => {
      const { _id, ...fields } = event.payload as any;
      const partial: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(fields)) {
        if (v !== undefined) partial[k] = v;
      }
      await ctx.modify(_id, partial as any);
    },
  )

  .mutateMethod(
    "create",
    {
      params: {
        name: string().minLength(1).maxLength(200),
        description: string().optional(),
        maxTeams: number().optional(),
        startDate: date().optional(),
      },
    },
    ONLY_SERVER &&
      (async (ctx: any, params: any) => {
        const _id = tournamentId.generate();
        const organizerId = ctx.$auth.params.accountId;
        await ctx.tournamentCreated.emit({
          _id,
          name: params.name,
          description: params.description,
          organizerId,
          maxTeams: params.maxTeams,
          startDate: params.startDate,
        });
        return { tournamentId: _id };
      }),
  )

  .mutateMethod(
    "update",
    {
      params: {
        _id: tournamentId,
        name: string().optional(),
        description: string().optional(),
        maxTeams: number().optional(),
        startDate: date().optional(),
        status: string().optional(),
      },
    },
    ONLY_SERVER &&
      (async (ctx: any, params: any) => {
        const tournament = await ctx.$query.findOne({ _id: params._id });
        if (!tournament || tournament.organizerId !== ctx.$auth.params.accountId) {
          return { error: "NOT_ORGANIZER" as const };
        }
        await ctx.tournamentUpdated.emit(params);
      }),
  )

  .protectBy(userToken, () => ({}))
  .clientQuery("getAll", async (ctx) => ctx.$query.find({}))
  .clientQuery("get", async (ctx, params: { _id: string }) =>
    ctx.$query.findOne({ _id: params._id }),
  );

export { userToken };
