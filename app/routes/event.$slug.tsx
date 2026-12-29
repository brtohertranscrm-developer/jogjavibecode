import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import EventDetailData from "@/app/event/[slug]/event-detail-data";
import NotFoundError from "@/components/errors/not-found-error";
import { metaT, publicPageHead } from "@/lib/seo/page-meta";
import { eventSchema } from "@/lib/seo/schema-templates";
import {
  fetchEventBySlug,
  fetchRelatedEvents,
} from "@/lib/server/events-public";

const loadEventData = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().min(1) }))
  .handler(async ({ data: { slug } }) => {
    const event = await fetchEventBySlug(slug);
    if (!event) {
      return null;
    }

    const relatedEvents = await fetchRelatedEvents(event.category, event.id);
    return { event, relatedEvents };
  });

export const Route = createFileRoute("/event/$slug")({
  loader: async ({ params }) => {
    const data = await loadEventData({ data: { slug: params.slug } });
    if (!data) {
      throw notFound();
    }
    return data;
  },
  head: ({ loaderData, match }) => {
    const event = loaderData?.event;
    const { locale } = match.context;

    if (!event) {
      return {
        meta: [{ title: metaT(locale)("eventNotFound") }],
      };
    }

    const description = event.description.slice(0, 160);

    return publicPageHead({
      title: `${event.name} | Jogja Vibe Code`,
      description,
      path: `/event/${event.slug}`,
      image: event.coverImage,
      locale,
    });
  },
  component: EventDetailRoute,
});

function EventDetailRoute() {
  const data = Route.useLoaderData();
  if (!data?.event) {
    return <NotFoundError />;
  }
  const { event, relatedEvents } = data;

  const eventData = eventSchema(event);

  return (
    <>
      <script type="application/ld+json">{JSON.stringify(eventData)}</script>
      <EventDetailData event={event} relatedEvents={relatedEvents} />
    </>
  );
}
