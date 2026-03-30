/// <reference path="../../arc.d.ts" />
import { aggregate, string, date, id } from "@arcote.tech/arc";
import { auth } from "@turnieje-koszykarskie/auth";

const { userId } = auth.ids;

export const teamId = id("team");

export const Team = aggregate("team", teamId, {
  name: string().minLength(1).maxLength(100),
  ownerId: userId,
  createdAt: date(),
})
  .publicEvent(
    "teamCreated",
    {
      _id: teamId,
      name: string(),
      ownerId: userId,
    },
    async (ctx, event) => {
      const p = event.payload as any;
      await ctx.set(p._id, {
        name: p.name,
        ownerId: p.ownerId,
        createdAt: event.createdAt,
      } as any);
    },
  )

  .mutateMethod(
    "create",
    {
      params: {
        name: string().minLength(1).maxLength(100),
      },
    },
    ONLY_SERVER &&
      (async (ctx, params) => {
        const _id = teamId.generate();
        const ownerId = ctx.$auth.params.accountId;
        await ctx.teamCreated.emit({
          _id,
          name: params.name,
          ownerId,
        });
        return { teamId: _id };
      }),
  )

  .clientQuery("getAll", async (ctx) => ctx.$query.find({}))
  .clientQuery("get", async (ctx, params: { _id: string }) =>
    ctx.$query.findOne({ _id: params._id }),
  );
