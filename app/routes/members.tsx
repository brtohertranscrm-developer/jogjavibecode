import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { MembersDirectoryClient } from "@/components/members/members-directory-client";
import { staticPageHead } from "@/lib/seo/page-meta";
import { fetchPublicMembers } from "@/lib/server/members-public";

const membersSearchSchema = z.object({
  origin: z
    .enum(["all", "jogja_local", "jogja_diaspora", "global_member"])
    .default("all")
    .catch("all"),
  memberRole: z.string().default("all").catch("all"),
  collab: z.boolean().default(false).catch(false),
  q: z.string().default("").catch(""),
});

const loadPublicMembersFn = createServerFn({ method: "GET" })
  .validator(membersSearchSchema)
  .handler(({ data }) =>
    fetchPublicMembers({
      origin: data.origin,
      roleTag: data.memberRole,
      collabOnly: data.collab,
      q: data.q,
    })
  );

export const Route = createFileRoute("/members")({
  validateSearch: membersSearchSchema,
  search: {
    middlewares: [
      stripSearchParams({
        origin: "all",
        memberRole: "all",
        collab: false,
        q: "",
      }),
    ],
  },
  loaderDeps: ({ search }) => ({ search }),
  loader: async ({ deps: { search } }) => {
    const initialMembers = await loadPublicMembersFn({ data: search });
    return { initialMembers };
  },
  head: ({ match }) =>
    staticPageHead("members", "/members", match.context.locale),
  component: MembersRoute,
});

function MembersRoute() {
  const { initialMembers } = Route.useLoaderData();
  const search = Route.useSearch();

  return (
    <MembersDirectoryClient initialMembers={initialMembers} search={search} />
  );
}
