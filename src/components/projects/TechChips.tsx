import TechChipList from './TechChipList';

type Chip = { _id: string; name?: string | null } | null;

interface TechChipsProps {
  skills?: Chip[] | null;
  /** Accessible name for the list, e.g. "Tech stack". */
  label: string;
  /**
   * Chips shown before the rest fold behind a "+N" chip. Leave it out to show
   * every chip.
   */
  max?: number;
  className?: string;
}

/**
 * The stack behind a project or role, as one quiet row of mono chips. Every
 * chip looks the same on purpose: colour here would compete with the cover
 * art and say nothing about the skill.
 */
export default function TechChips({ skills, label, max, className }: TechChipsProps) {
  // A reference to a deleted skill dereferences to null, and the same skill
  // can be referenced twice — neither should render.
  const seen = new Set<string>();
  const chips: { id: string; name: string }[] = [];
  for (const skill of skills ?? []) {
    const name = skill?.name?.trim();
    if (!skill || !name || seen.has(skill._id)) continue;
    seen.add(skill._id);
    chips.push({ id: skill._id, name });
  }

  if (chips.length === 0) return null;

  return <TechChipList chips={chips} label={label} max={max} className={className} />;
}
