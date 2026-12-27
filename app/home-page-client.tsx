import { getRouteApi } from "@tanstack/react-router";
import { CommunityPortalHome } from "@/components/home/community-portal-home";
import { HomeStructuredData } from "@/components/sections/home-structured-data";
import { ProjectShowcase } from "@/components/sections/project-showcase";
import { ProjectShowcaseProvider } from "@/components/sections/project-showcase/project-showcase-context";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { Footer } from "@/components/ui/footer";
import { Navbar } from "@/components/ui/navbar";

// getRouteApi instead of importing `Route`: app/routes/index.tsx imports this file.
const homeRoute = getRouteApi("/");

export default function HomePageClient() {
  const {
    initialProjects,
    initialNextCursor,
    initialError,
    initialCategories,
    initialFilter,
    initialSort,
    communityData,
  } = homeRoute.useLoaderData();

  return (
    <div className="bg-background min-h-svh">
      <HomeStructuredData />

      <Navbar showNavigation={true} />

      <main className="outline-none" id="main-content" tabIndex={-1}>
        <CommunityPortalHome
          categories={initialCategories}
          communityData={communityData}
          showcaseSlot={
            <ErrorBoundary sectionName="Project Showcase">
              <ProjectShowcaseProvider
                initialCategories={initialCategories}
                initialError={initialError}
                initialFilter={initialFilter}
                initialNextCursor={initialNextCursor}
                initialProjects={initialProjects}
                initialSort={initialSort}
              >
                <ProjectShowcase />
              </ProjectShowcaseProvider>
            </ErrorBoundary>
          }
        />
      </main>

      <Footer />
    </div>
  );
}
