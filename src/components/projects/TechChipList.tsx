'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const CHIP = 'rounded-md px-2 py-0.5 font-nf text-[0.6875rem] leading-5 ring-1 ring-inset';

interface TechChipListProps {
  chips: { id: string; name: string }[];
  label: string;
  max?: number;
  className?: string;
}

/**
 * TechChips' list. Past `max` chips the rest fold behind a "+N" chip that
 * shows them all; folding a single chip would save nothing, so a list only
 * one over the limit shows whole.
 */
export default function TechChipList({ chips, label, max, className }: TechChipListProps) {
  const t = useTranslations('techChips');
  const [expanded, setExpanded] = useState(false);

  const foldable = max !== undefined && chips.length > max + 1;
  const shown = foldable && !expanded ? chips.slice(0, max) : chips;
  const hidden = chips.length - shown.length;

  return (
    <ul aria-label={label} className={cn('flex flex-wrap gap-1.5', className)}>
      {shown.map((chip) => (
        <li
          key={chip.id}
          className={cn(CHIP, 'bg-ctp-surface0/60 text-ctp-subtext1 ring-ctp-surface1/70')}
        >
          {chip.name}
        </li>
      ))}
      {foldable && (
        <li>
          <button
            type="button"
            aria-expanded={expanded}
            aria-label={expanded ? t('less') : t('more', { count: hidden })}
            onClick={() => setExpanded((value) => !value)}
            className={cn(
              CHIP,
              'cursor-pointer bg-transparent text-ctp-lavender ring-ctp-lavender/40 transition-colors hover:bg-ctp-lavender/10 hover:ring-ctp-lavender focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ctp-lavender latte:text-ctp-lavender-800'
            )}
          >
            {expanded ? '−' : `+${hidden}`}
          </button>
        </li>
      )}
    </ul>
  );
}
