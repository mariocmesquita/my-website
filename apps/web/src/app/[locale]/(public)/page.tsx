import { SceneArt } from '@/components/art/SceneArt';
import { CareerSection } from '@/components/sections/CareerSection';
import { ContactSection } from '@/components/sections/ContactSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { PostsSection } from '@/components/sections/PostsSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { getCareerData } from '@/server/career';
import { getPublishedPosts } from '@/server/post';
import { getProfileData } from '@/server/profile';
import { getPublishedProjects } from '@/server/project';

interface HomeProps {
  params: Promise<{ locale: string }>;
}

export default async function Home({ params }: HomeProps) {
  const { locale } = await params;
  const [profile, careers, projects, posts] = await Promise.all([
    getProfileData(locale),
    getCareerData(locale),
    getPublishedProjects(locale),
    getPublishedPosts(locale),
  ]);

  const hasLists = posts.length > 0 || careers.length > 0;

  return (
    <>
      <HeroSection profile={profile} careers={careers} locale={locale} />
      <SceneArt />
      <ProjectsSection projects={projects} />
      {hasLists && (
        <div className="site-wrap grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] gap-x-[72px] gap-y-14 pt-10 pb-[88px]">
          <PostsSection posts={posts} locale={locale} />
          <CareerSection entries={careers} />
        </div>
      )}
      <ContactSection email={profile?.email} socialLinks={profile?.socialLinks} />
    </>
  );
}
