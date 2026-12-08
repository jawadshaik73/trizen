import React from 'react';
import { ServiceCategory } from '../../types';
import { CategoryEmblem, CheckSealIcon } from '../icons/CustomIcons';

interface CategoryPickerProps {
  categories: ServiceCategory[];
  selected: string[];
  disabled?: boolean;
  onChange: (next: string[]) => void;
}

export const CategoryPicker: React.FC<CategoryPickerProps> = ({
  categories,
  selected,
  disabled = false,
  onChange,
}) => {
  const toggleCategory = (slug: string) => {
    if (disabled) return;
    if (selected.includes(slug)) {
      onChange(selected.filter((item) => item !== slug));
    } else {
      onChange([...selected, slug]);
    }
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {categories.map((cat) => {
        const active = selected.includes(cat.slug);
        return (
          <button
            key={cat.slug}
            type="button"
            disabled={disabled}
            onClick={() => toggleCategory(cat.slug)}
            className={`flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-colors ${disabled ? 'cursor-not-allowed opacity-70' : ''
              } ${active
                ? 'border-spruce bg-spruce-soft/75 dark:border-spruce-mint dark:bg-[#15332B]'
                : 'border-stoneborder-light bg-surface-light hover:bg-sand-light/60 dark:border-stoneborder-dark dark:bg-[#141210] dark:hover:bg-sand-dark/60'
              }`}
          >
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${active
                ? 'bg-spruce text-[#FAF8F5] dark:bg-spruce-mint dark:text-[#0B1F17]'
                : 'bg-sand-light text-spruce dark:bg-sand-dark dark:text-spruce-mint'
                }`}
            >
              <CategoryEmblem slug={cat.slug} size={22} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-[#1C1917] dark:text-[#F5F2EC]">
                  {cat.name}
                </span>
                {active && (
                  <span className="text-spruce dark:text-spruce-mint">
                    <CheckSealIcon size={17} />
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs leading-snug text-[#57534E] dark:text-[#A8A29E]">
                {cat.tagline}
              </p>
              <p className="mt-2 text-[11px] font-semibold text-terracotta dark:text-terracotta-coral">
                Recommended: {cat.recommendedCert}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
};
