'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useProfile } from '@/components/ProfileProvider';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselProgress,
} from '@/components/ui/carousel';
import SectionHeading from '@/components/ui/SectionHeading';
import { Link } from '@/i18n/routing';
import { useMediaQuery } from '@/lib/useMediaQuery';
import type { ListSkillCategoriesQueryResult, ListSkillsQueryResult } from '@/sanity/types';
import CategoryChips from './CategoryChips';
import SkillItem from './SkillItem';
import { useSkillLogos } from './useSkillLogos';

// One card per ~80% of a phone screen (so the next one peeks in), then 2/3/4
// across. The card itself is fluid up to its max width, so it always fits.
const SLIDE = 'basis-[80%] min-[480px]:basis-[60%] sm:basis-1/2 md:basis-1/3 xl:basis-1/4';

// Below `md` a row holds at most two cards, so a short hand reads better.
const WIDE = '(min-width: 768px)';

type Props = {
  skills: ListSkillsQueryResult;
  categories: ListSkillCategoriesQueryResult;
  /** Cards per category below `md`; the rest of each category's hand shows
   *  from `md` up. Every card is still in the page: this only hides some. */
  narrowCount?: number;
};

const SkillsSection: React.FC<Props> = ({ skills, categories, narrowCount }) => {
  const t = useTranslations('skills');
  const intro = useProfile().intros.skills;
  // No "All" here — the carousel is always a single category, defaulting to the first one.
  const [activeCategory, setActiveCategory] = useState<string | null>(
    () => categories[0]?._id ?? null
  );

  // The cards are dealt when the section scrolls into view, not on page load
  // far above it, where the animation would play to nobody. A category
  // change re-keys the carousel, so the new hand is dealt in turn.
  //
  // "Into view" is the section's top edge passing the lower 15% of the
  // viewport, not a share of its height: a share of a section this tall may
  // never fit on a short or zoomed-in screen. Focus arriving inside (a
  // keyboard user tabbing ahead of the scroll) deals too.
  const sectionRef = useRef<HTMLDivElement>(null);
  const [dealt, setDealt] = useState(false);
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const deal = () => setDealt(true);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) deal();
      },
      { rootMargin: '0px 0px -15% 0px' }
    );
    observer.observe(section);
    section.addEventListener('focusin', deal);
    return () => {
      observer.disconnect();
      section.removeEventListener('focusin', deal);
    };
  }, []);

  // The page arrives without the logos (see the home page); they fill in
  // after load, long before anyone scrolls this far.
  const logos = useSkillLogos(dealt);
  // The server renders the desktop hand; a phone trims it on hydration,
  // long before anyone scrolls down here.
  const wide = useMediaQuery(WIDE, true);
  const limit = wide || narrowCount === undefined ? Number.POSITIVE_INFINITY : narrowCount;
  const filtered = useMemo(() => {
    const inCategory = (
      activeCategory ? skills.filter((skill) => skill.category?._id === activeCategory) : skills
    ).slice(0, limit);
    if (!logos) return inCategory;
    return inCategory.map((skill) => ({ ...skill, svgCode: logos[skill._id] ?? skill.svgCode }));
  }, [skills, activeCategory, logos, limit]);

  return (
    <div ref={sectionRef} data-deal={dealt ? 'dealt' : 'waiting'} className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 text-center lg:px-8">
        <SectionHeading index="04" eyebrow={t('eyebrow')} title={intro.title} />
        {intro.lede && (
          <p className="mx-auto mt-4 max-w-2xl text-pretty text-ctp-subtext1">{intro.lede}</p>
        )}

        <CategoryChips
          categories={categories}
          activeCategory={activeCategory}
          onSelect={(id) => setActiveCategory(id)}
          showAll={false}
          plural
          className="mt-10"
        />

        {/* Embla carousel. Re-keyed on category so it re-inits at slide 0.
            The viewport bleeds into the page padding via negative margins so
            cards can extend past the container edge under the fade mask, and
            the vertical padding leaves room for an active card's lift. */}
        <Carousel
          key={`${activeCategory ?? 'all'}-${filtered.length}`}
          label={t('carouselLabel')}
          roleDescription={t('carouselRole')}
          opts={{
            // Mobile centres one card at a time; sm+ keeps a start-aligned row.
            align: 'center',
            containScroll: 'trimSnaps',
            slidesToScroll: 1,
            breakpoints: {
              '(min-width: 640px)': { align: 'start' },
            },
            // A mouse drag on a card tilts it rather than scrolling the row;
            // touch swipes always drive the carousel.
            watchDrag: (_emblaApi, event) => {
              if ('touches' in event) return true;
              const target = event.target as HTMLElement | null;
              return !target?.closest('[data-card]');
            },
          }}
          className="-mx-6 mt-12 px-6 sm:mt-14 lg:mt-16"
        >
          {/* A hand shorter than the row (a narrow category, a wide screen)
              sits centred; once it overflows, `safe` falls back to start so
              the carousel still scrolls from the first card. */}
          <CarouselContent className="justify-center-safe py-10">
            {filtered.map((skill, i) => (
              <CarouselItem key={skill._id} className={SLIDE}>
                <div
                  className="skill-deal flex justify-center"
                  style={{ '--i': i, '--deal-turn': i % 2 ? -1 : 1 } as React.CSSProperties}
                >
                  <SkillItem skill={skill} />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>

          {/* Controls live under the row, not on top of it, so they never
              cover a card (or collide with the floating social links). */}
          <div className="grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-6 sm:grid-cols-[auto_1fr_auto]">
            <div className="flex gap-2">
              <CarouselPrevious label={t('previousSkills')} />
              <CarouselNext label={t('nextSkills')} />
            </div>
            <CarouselProgress className="max-w-md" />
            {/* Raw lavender is 2.8:1 on latte's base; its 900 shade reads. */}
            <Link
              href="/skills"
              className="group col-span-2 inline-flex items-center gap-1.5 justify-self-center rounded-sm font-semibold text-ctp-lavender transition-colors hover:text-ctp-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ctp-lavender sm:col-span-1 sm:justify-self-end latte:text-ctp-lavender-900 latte:hover:text-ctp-pink-950"
            >
              {t('seeMore')}
              <span
                aria-hidden
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                &rarr;
              </span>
            </Link>
          </div>
        </Carousel>
      </div>
    </div>
  );
};

export default SkillsSection;
