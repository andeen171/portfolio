import Image from 'next/image';
import TiltCard from '@/components/TiltCard';
import ProfilePic from '@/img/icon.png';
import type { Profile } from '@/lib/profile';
import { cn } from '@/lib/utils';

interface ProfileCardProps {
  name: string;
  /** The type line, trading-card style: the current role. */
  type: string;
  /** Where he is right now, read from the open-ended experiences in Sanity. */
  statuses: { key: string; label: string; company: string }[];
  flavor: string;
  origin: string;
  handle?: string;
  /** The Sanity photo; without one, the bundled portrait. */
  photo: Profile['photo'];
  photoAlt: string;
  className?: string;
}

/**
 * The portrait as a trading card, so About shares a frame with the skill
 * deck: a foil border (a conic gradient spinning behind a 3px gap), name bar,
 * art window, one panel for the role and the current job, and flavor text.
 *
 * Like the skill cards it tilts toward the pointer (TiltCard), but its foil is
 * its own: a scanline aurora over the art and a 戦 seal that lights up in the
 * corner. Every visual that reacts to the pointer is in
 * `src/styles/profile-card.css`.
 */
export default function ProfileCard({
  name,
  type,
  statuses,
  flavor,
  origin,
  handle,
  photo,
  photoAlt,
  className,
}: ProfileCardProps) {
  return (
    <TiltCard
      className={cn(
        'profile-card relative isolate overflow-hidden rounded-[1.4375rem] p-[3px] shadow-2xl shadow-ctp-crust/60 latte:shadow-ctp-overlay0/40',
        className
      )}
    >
      {/* Foil border. Oversized so the corners stay covered as it turns. */}
      <span
        aria-hidden="true"
        style={{ animationDuration: '9s' }}
        className="absolute inset-[-60%] -z-10 animate-spin bg-[conic-gradient(from_0deg,var(--catppuccin-color-teal),var(--catppuccin-color-sky),var(--catppuccin-color-lavender),var(--catppuccin-color-mauve),var(--catppuccin-color-pink),var(--catppuccin-color-peach),var(--catppuccin-color-teal))] motion-reduce:animate-none"
      />

      <div className="flex flex-col gap-2.5 rounded-[1.25rem] bg-ctp-mantle p-3">
        <div className="flex items-center justify-between gap-3 rounded-lg bg-ctp-crust/70 px-3 py-2 ring-1 ring-ctp-surface0 latte:bg-ctp-base">
          <p className="truncate font-nf text-sm font-bold text-ctp-text">{name}</p>
          {/* The logo's 戦 ("fight") as the card's set symbol. */}
          <span
            aria-hidden="true"
            className="profile-card__symbol animated-gradient-text shrink-0 text-base leading-none font-extrabold"
          >
            戦
          </span>
        </div>

        <div className="profile-card__art relative overflow-hidden rounded-xl ring-1 ring-ctp-surface1">
          <Image
            {...(photo
              ? {
                  src: photo.src,
                  width: 720,
                  height: 720,
                  ...(photo.blurDataURL && {
                    placeholder: 'blur' as const,
                    blurDataURL: photo.blurDataURL,
                  }),
                }
              : { src: ProfilePic, placeholder: 'blur' as const })}
            alt={photoAlt}
            sizes="(min-width: 1024px) 22rem, 20rem"
            className="aspect-square w-full object-cover"
          />
          <span aria-hidden="true" className="profile-card__aurora" />
          <span aria-hidden="true" className="profile-card__seal">
            戦
          </span>
        </div>

        {(type || statuses.length > 0) && (
          <div className="flex flex-col gap-1.5 rounded-md bg-ctp-crust/70 px-3 py-2 font-nf text-[0.6875rem] ring-1 ring-ctp-surface0 latte:bg-ctp-base">
            {type && (
              <p className="font-semibold tracking-wide text-ctp-subtext1">{type}</p>
            )}
            {statuses.map((status) => (
              <p key={status.key} className="flex min-w-0 items-center gap-2.5">
                <span aria-hidden="true" className="relative flex size-2 shrink-0">
                  <span className="absolute inline-flex size-full rounded-full bg-ctp-green opacity-60 motion-safe:animate-ping" />
                  <span className="relative inline-flex size-2 rounded-full bg-ctp-green" />
                </span>
                <span className="shrink-0 font-semibold tracking-wider text-ctp-green uppercase latte:text-ctp-green-900">
                  {status.label}
                </span>
                <span className="truncate font-semibold text-ctp-text" title={status.company}>
                  {status.company}
                </span>
              </p>
            ))}
          </div>
        )}

        {flavor && (
          <div className="rounded-lg bg-ctp-base/60 px-3 py-3 ring-1 ring-ctp-surface0 latte:bg-ctp-crust/40">
            <p className="text-sm text-ctp-subtext1 italic">“{flavor}”</p>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 px-1 font-nf text-[0.625rem] tracking-wider text-ctp-overlay1 uppercase latte:text-ctp-subtext1">
          <span className="truncate">{origin}</span>
          {handle && <span className="shrink-0 normal-case">{handle}</span>}
        </div>
      </div>

      <span aria-hidden="true" className="profile-card__glare" />
    </TiltCard>
  );
}
