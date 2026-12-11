import { ArrowUpRightIcon, DocumentArrowDownIcon, EnvelopeIcon } from '@heroicons/react/20/solid';
import { useTranslations } from 'next-intl';
import SectionHeading from '@/components/ui/SectionHeading';
import type { Profile, SocialPlatform } from '@/lib/profile';
import { SOCIAL_NETWORKS } from '@/lib/social';
import { cn } from '@/lib/utils';

/** Static class strings so Tailwind sees every accent. */
const ACCENTS: Record<SocialPlatform, { accent: string; hover: string }> = {
  linkedin: {
    accent: 'text-ctp-sapphire',
    hover: 'hover:ring-ctp-sapphire/70 hover:shadow-ctp-sapphire/15',
  },
  github: { accent: 'text-ctp-mauve', hover: 'hover:ring-ctp-mauve/70 hover:shadow-ctp-mauve/15' },
  x: { accent: 'text-ctp-sky', hover: 'hover:ring-ctp-sky/70 hover:shadow-ctp-sky/15' },
  instagram: { accent: 'text-ctp-pink', hover: 'hover:ring-ctp-pink/70 hover:shadow-ctp-pink/15' },
};

/** A shell prompt line; decorative, so the commands aren't read aloud. */
function Prompt({
  cwd,
  command,
  cursor = false,
}: {
  cwd: string;
  command?: string;
  cursor?: boolean;
}) {
  return (
    <p aria-hidden="true" className="font-nf text-sm text-ctp-subtext0 sm:text-base">
      <span className="text-ctp-mauve">{cwd}</span> <span className="text-ctp-teal">❯</span>{' '}
      {command && <span className="text-ctp-text">{command}</span>}
      {cursor && (
        <span className="inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-ctp-lavender motion-safe:animate-pulse" />
      )}
    </p>
  );
}

export default function ContactSection({ profile }: { profile: Profile }) {
  const t = useTranslations('contact');
  // The same localized path the section eyebrow prints.
  const cwd = `~/${t('eyebrow')}`;
  const { user, host } = profile.terminal;
  const login = user ? `${user}${host ? `@${host}` : ''}: ` : '';

  const channels = profile.socials
    .filter((social) => social.inContact)
    .map((social) => ({
      ...social,
      ...SOCIAL_NETWORKS[social.platform],
      ...ACCENTS[social.platform],
    }));

  return (
    <div className="mx-auto max-w-4xl px-4 pt-16 pb-24 sm:px-6 sm:pt-24 sm:pb-32 lg:px-8">
      <SectionHeading index="05" eyebrow={t('eyebrow')} title={profile.contactTitle} />

      <div className="mt-12 overflow-hidden rounded-2xl bg-ctp-mantle/70 shadow-2xl shadow-ctp-crust/50 ring-1 ring-ctp-surface1/70 backdrop-blur-md latte:shadow-ctp-overlay0/30">
        {/* Window chrome */}
        <div
          aria-hidden="true"
          className="relative flex items-center gap-2 border-b border-ctp-surface0 bg-ctp-crust/60 px-4 py-3"
        >
          <span className="size-3 rounded-full bg-ctp-red/80" />
          <span className="size-3 rounded-full bg-ctp-yellow/80" />
          <span className="size-3 rounded-full bg-ctp-green/80" />
          <span className="absolute inset-x-20 truncate text-center font-nf text-xs text-ctp-overlay1 latte:text-ctp-subtext1">
            {login}
            {cwd}
          </span>
        </div>

        <div className="space-y-5 p-5 sm:p-8">
          {profile.contactInvite && (
            <>
              <Prompt cwd={cwd} command="cat invite.md" />
              <p className="max-w-2xl text-lg leading-relaxed text-pretty text-ctp-text sm:text-xl">
                {profile.contactInvite}
              </p>
            </>
          )}

          {(profile.email || profile.resumeUrl) && (
            <>
              <Prompt cwd={cwd} command="cat contact.txt" />
              <div className="grid gap-3 sm:flex sm:flex-wrap">
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="group inline-flex min-h-12 items-center gap-3 rounded-xl bg-ctp-base/60 px-4 py-3 ring-1 ring-ctp-surface1 transition hover:-translate-y-0.5 hover:ring-ctp-green/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ctp-lavender motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    <EnvelopeIcon aria-hidden="true" className="size-5 shrink-0 text-ctp-green" />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-ctp-text">
                        {t('email')}
                      </span>
                      <span className="block break-all font-nf text-xs text-ctp-subtext0 latte:text-ctp-subtext1">
                        {profile.email}
                      </span>
                    </span>
                  </a>
                )}
                {profile.resumeUrl && (
                  <a
                    href={`${profile.resumeUrl}?dl=`}
                    className="group inline-flex min-h-12 items-center gap-3 rounded-xl bg-ctp-base/60 px-4 py-3 ring-1 ring-ctp-surface1 transition hover:-translate-y-0.5 hover:ring-ctp-peach/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ctp-lavender motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    <DocumentArrowDownIcon
                      aria-hidden="true"
                      className="size-5 shrink-0 text-ctp-peach"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-ctp-text">
                        {t('resume')}
                      </span>
                      <span className="block font-nf text-xs text-ctp-subtext0 latte:text-ctp-subtext1">
                        {t('resumeFile')}
                      </span>
                    </span>
                  </a>
                )}
              </div>
            </>
          )}

          {channels.length > 0 && (
            <>
              <Prompt cwd={cwd} command="ls channels/" />
              <h3 className="sr-only">{t('channels')}</h3>
              <ul className="grid gap-3 sm:grid-cols-3">
                {channels.map(({ platform, name, handle, url, Icon, blurb, accent, hover }) => (
                  <li key={platform}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        'group relative flex h-full items-center gap-4 rounded-xl bg-ctp-base/60 p-4 pr-10 shadow-lg shadow-transparent ring-1 ring-ctp-surface1 transition duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ctp-lavender motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:flex-col sm:items-start sm:pr-4',
                        hover
                      )}
                    >
                      <Icon className={cn('size-6 shrink-0', accent)} />
                      <ArrowUpRightIcon
                        aria-hidden="true"
                        className="absolute top-4 right-4 size-4 text-ctp-overlay1 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ctp-text motion-reduce:transition-none"
                      />
                      {/* A row on phones, a small card from `sm` up. */}
                      <span className="min-w-0">
                        <span className="block font-semibold text-ctp-text">{name}</span>
                        <span className="block truncate font-nf text-xs text-ctp-subtext0 latte:text-ctp-subtext1">
                          {handle}
                        </span>
                        {blurb && (
                          <span className="mt-1 block text-sm text-ctp-subtext1 sm:mt-4">
                            {blurb}
                          </span>
                        )}
                      </span>
                      <span className="sr-only">{t('newTab')}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}

          <Prompt cwd={cwd} cursor />
        </div>
      </div>
    </div>
  );
}
