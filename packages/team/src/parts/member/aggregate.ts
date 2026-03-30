/// <reference path="../../arc.d.ts" />
import { aggregate, string, date, id } from "@arcote.tech/arc";
import { auth } from "@turnieje-koszykarskie/auth";
import { teamId } from "../team/aggregate";

const { userId } = auth.ids;

export const teamMemberId = id("teamMember");

export const TeamMember = aggregate("teamMember", teamMemberId, {
  teamId,
  name: string().minLength(1).maxLength(100),
  email: string().optional(),
  userId: userId.optional(),
  role: string(),
  status: string(),
  addedAt: date(),
})
  .publicEvent(
    "memberAdded",
    {
      _id: teamMemberId,
      teamId,
      name: string(),
      email: string().optional(),
      userId: userId.optional(),
      role: string(),
      status: string(),
    },
    async (ctx, event) => {
      const p = event.payload as any;
      await ctx.set(p._id, {
        teamId: p.teamId,
        name: p.name,
        email: p.email ?? null,
        userId: p.userId ?? null,
        role: p.role,
        status: p.status,
        addedAt: event.createdAt,
      } as any);
    },
  )

  .publicEvent(
    "invitationAccepted",
    {
      _id: teamMemberId,
      userId,
    },
    async (ctx, event) => {
      const p = event.payload as any;
      await ctx.modify(p._id, {
        userId: p.userId,
        status: "active",
      } as any);
    },
  )

  .publicEvent(
    "memberRemoved",
    {
      _id: teamMemberId,
    },
    async (ctx, event) => {
      await ctx.remove(event.payload._id as any);
    },
  )

  .mutateMethod(
    "addMember",
    {
      params: {
        teamId,
        name: string().minLength(1).maxLength(100),
        email: string().optional(),
        role: string().optional(),
      },
    },
    ONLY_SERVER &&
      (async (ctx: any, params: any) => {
        const _id = teamMemberId.generate();
        const hasEmail = !!params.email;
        const role = params.role || "player";
        const isOwner = role === "owner";
        await ctx.memberAdded.emit({
          _id,
          teamId: params.teamId,
          name: params.name,
          email: params.email,
          userId: isOwner ? ctx.$auth.params.accountId : undefined,
          role,
          status: isOwner ? "active" : hasEmail ? "invited" : "active",
        });
        return { teamMemberId: _id };
      }),
  )

  .mutateMethod(
    "acceptInvitation",
    {
      params: {
        _id: teamMemberId,
      },
    },
    ONLY_SERVER &&
      (async (ctx: any, params: any) => {
        const currentUserId = ctx.$auth.params.accountId;
        await ctx.invitationAccepted.emit({
          _id: params._id,
          userId: currentUserId,
        });
      }),
  )

  .mutateMethod(
    "removeMember",
    {
      params: {
        _id: teamMemberId,
      },
    },
    ONLY_SERVER &&
      (async (ctx: any, params: any) => {
        await ctx.memberRemoved.emit({
          _id: params._id,
        });
      }),
  )

  .clientQuery("getByTeam", async (ctx, params: { teamId: string }) =>
    ctx.$query.find({ where: { teamId: params.teamId } }),
  )
  .clientQuery("getMyTeams", async (ctx) => ctx.$query.find({}))
  .clientQuery("getMyInvitations", async (ctx, params: { email: string }) =>
    ctx.$query.find({
      where: { status: "invited", email: params.email },
    }),
  );
