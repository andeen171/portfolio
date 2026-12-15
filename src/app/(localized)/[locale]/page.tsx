import AboutSection from '@/components/about/AboutSection';
import ExperiencesSection from '@/components/experiences/ExperiencesSection';
import HeroSection from '@/components/HeroSection';
import ContactSection from '@/components/home/ContactSection';
import ProjectsSection from '@/components/projects/ProjectsSection';
import SkillsSection from '@/components/skills/SkillsSection';
import { getProfile } from '@/lib/getProfile';
import { type AppLocale, sanityLang } from '@/lib/profile';
import { topSkillsPerCategory } from '@/lib/skillSort';
import { client, sanityFetchOptions } from '@/sanity/lib/client';
import {
  heroQuery,
  listSkillCategoriesQuery,
  listSkillsQuery,
  previewExperiencesQuery,
  previewProjectsQuery,
} from '@/sanity/queries';

// Section ids are a contract: the command palette and the hero's links jump
// to them. scroll-margin keeps a jumped-to section clear of the fixed header,
// which grows from 56px to 68px at `sm`.
const anchor = 'scroll-mt-16 sm:scroll-mt-20';

// The home shows each category's strongest few; /skills has the whole deck.
// Five fill a desktop row (four cards across at xl, three at md) with one
// more to scroll to; phones show fewer of them (SkillsSection's `narrowCount`).
const SKILLS_PER_CATEGORY = 5;
const SKILLS_PER_CATEGORY_NARROW = 3;

export default async function IndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = { lang: sanityLang(locale as AppLocale) };
  const [profile, hero, experiences, projects, skills, skillCategories] = await Promise.all([
    getProfile(locale as AppLocale),
    client.fetch(heroQuery, {}, sanityFetchOptions),
    client.fetch(previewExperiencesQuery, {}, sanityFetchOptions),
    client.fetch(previewProjectsQuery, lang, sanityFetchOptions),
    client.fetch(listSkillsQuery, lang, sanityFetchOptions),
    client.fetch(listSkillCategoriesQuery, {}, sanityFetchOptions),
  ]);

  return (
    <>
      <HeroSection hero={hero} profile={profile} />
      <section id="about" className={anchor}>
        <AboutSection current={hero?.current} />
      </section>
      <section id="projects" className={anchor}>
        <ProjectsSection projects={projects} intro={profile.intros.projects} />
      </section>
      <section id="experiences" className={anchor}>
        <ExperiencesSection experiences={experiences} intro={profile.intros.experiences} />
      </section>
      <section id="skills" className={anchor}>
        {/* A short hand of the deck, sent without its logos: the section
            fetches them after load (useSkillLogos). /skills keeps the full
            deck with the logos inline, since there the cards come first. */}
        <SkillsSection
          skills={topSkillsPerCategory(skills, SKILLS_PER_CATEGORY).map((skill) => ({
            ...skill,
            svgCode: null,
          }))}
          categories={skillCategories}
          narrowCount={SKILLS_PER_CATEGORY_NARROW}
        />
      </section>
      <section id="contact" className={anchor}>
        <ContactSection profile={profile} />
      </section>
    </>
  );
}
