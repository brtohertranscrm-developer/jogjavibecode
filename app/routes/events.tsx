import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import EventListClient from "@/app/event/list/event-list-client";
import { staticPageHead } from "@/lib/seo/page-meta";
import { fetchApprovedEvents } from "@/lib/server/events-public";

const loadApprovedEvents = createServerFn({ method: "GET" }).handler(() =>
  fetchApprovedEvents()
);

export const Route = createFileRoute("/events")({
  validateSearch: z.object({
    category: z
      .enum(["All", "workshop", "meetup", "conference", "hackathon"])
      .default("All")
      .catch("All"),
    location: z
      .enum(["All", "online", "offline", "hybrid"])
      .default("All")
      .catch("All"),
    sort: z.enum(["nearest", "latest"]).default("nearest").catch("nearest"),
    view: z.enum(["grid", "list"]).default("grid").catch("grid"),
  }),
  search: {
    middlewares: [
      stripSearchParams({
        category: "All",
        location: "All",
        sort: "nearest",
        view: "grid",
      }),
    ],
  },
  staleTime: 60_000,
  gcTime: 5 * 60_000,
  loader: async () => {
    const initialEvents = await loadApprovedEvents();
    return { initialEvents };
  },
  head: ({ match }) =>
    staticPageHead("events", "/events", match.context.locale),
  component: EventsRoute,
});

function EventsRoute() {
  const { initialEvents } = Route.useLoaderData();
  const search = Route.useSearch();

  return <EventListClient initialEvents={initialEvents} search={search} />;
}
