import React, { useState } from 'react';
import { WorkHistoryItem } from '../../types';
import { CloseCrossIcon, PlusNodeIcon, TrashBinIcon } from '../icons/CustomIcons';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface SkillsExperienceEditorProps {
  skills: string[];
  languages: string[];
  workHistory: WorkHistoryItem[];
  disabled?: boolean;
  onSkillsChange: (skills: string[]) => void;
  onLanguagesChange: (languages: string[]) => void;
  onWorkHistoryChange: (items: WorkHistoryItem[]) => void;
}

export const SkillsExperienceEditor: React.FC<SkillsExperienceEditorProps> = ({
  skills,
  languages,
  workHistory,
  disabled = false,
  onSkillsChange,
  onLanguagesChange,
  onWorkHistoryChange,
}) => {
  const [skillInput, setSkillInput] = useState('');
  const [langInput, setLangInput] = useState('');

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed || skills.includes(trimmed) || disabled) return;
    onSkillsChange([...skills, trimmed]);
    setSkillInput('');
  };

  const addLanguage = () => {
    const trimmed = langInput.trim();
    if (!trimmed || languages.includes(trimmed) || disabled) return;
    onLanguagesChange([...languages, trimmed]);
    setLangInput('');
  };

  const addWorkItem = () => {
    if (disabled) return;
    onWorkHistoryChange([
      ...workHistory,
      { title: '', organization: '', duration: '', summary: '' },
    ]);
  };

  const updateWorkItem = (idx: number, field: keyof WorkHistoryItem, value: string) => {
    const copy = workHistory.map((item, i) => (i === idx ? { ...item, [field]: value } : item));
    onWorkHistoryChange(copy);
  };

  const removeWorkItem = (idx: number) => {
    onWorkHistoryChange(workHistory.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-6">
      {/* Core Skills */}
      <div className="space-y-2.5">
        <label className="block text-xs font-semibold uppercase tracking-wide text-[#57534E] dark:text-[#B5AEA5]">
          Core Technical Skills <span className="text-terracotta">*</span>
        </label>
        <div className="flex gap-2">
          <div className="flex-1">
            <Input
              placeholder="e.g. Leak Diagnostics, Inverter PCB Repair, Cabinet Joinery"
              value={skillInput}
              disabled={disabled}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill();
                }
              }}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={disabled || !skillInput.trim()}
            leftIcon={<PlusNodeIcon size={16} />}
            onClick={addSkill}
          >
            Add Skill
          </Button>
        </div>

        {skills.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded-full border border-spruce/25 bg-spruce-soft px-3 py-1 text-xs font-semibold text-spruce dark:border-spruce-mint/30 dark:bg-[#15332B] dark:text-[#7CE0C3]"
              >
                <span>{skill}</span>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => onSkillsChange(skills.filter((s) => s !== skill))}
                    className="rounded-full p-0.5 hover:bg-spruce/15"
                    aria-label={`Remove skill ${skill}`}
                  >
                    <CloseCrossIcon size={12} />
                  </button>
                )}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Spoken Languages */}
      <div className="space-y-2.5">
        <label className="block text-xs font-semibold uppercase tracking-wide text-[#57534E] dark:text-[#B5AEA5]">
          Languages Spoken
        </label>
        <div className="flex gap-2">
          <div className="flex-1">
            <Input
              placeholder="e.g. English, Hindi, Tamil"
              value={langInput}
              disabled={disabled}
              onChange={(e) => setLangInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addLanguage();
                }
              }}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={disabled || !langInput.trim()}
            leftIcon={<PlusNodeIcon size={16} />}
            onClick={addLanguage}
          >
            Add Language
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {languages.map((lang) => (
            <span
              key={lang}
              className="inline-flex items-center gap-1.5 rounded-full border border-stoneborder-light bg-sand-light px-3 py-1 text-xs font-semibold text-[#1C1917] dark:border-stoneborder-dark dark:bg-sand-dark dark:text-[#F5F2EC]"
            >
              <span>{lang}</span>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => onLanguagesChange(languages.filter((l) => l !== lang))}
                  className="rounded-full p-0.5 opacity-70 hover:opacity-100"
                  aria-label={`Remove language ${lang}`}
                >
                  <CloseCrossIcon size={12} />
                </button>
              )}
            </span>
          ))}
        </div>
      </div>

      {/* Work History */}
      <div className="space-y-3 border-t border-stoneborder-light pt-5 dark:border-stoneborder-dark">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-display text-sm font-bold text-[#1C1917] dark:text-[#F5F2EC]">
              Work Experience & Credentials
            </h4>
            <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
              List previous workshops, contractors, or independent service operations
            </p>
          </div>
          {!disabled && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<PlusNodeIcon size={15} />}
              onClick={addWorkItem}
            >
              Add Role
            </Button>
          )}
        </div>

        {workHistory.length === 0 ? (
          <p className="rounded-2xl bg-sand-light/60 p-4 text-xs text-[#57534E] dark:bg-sand-dark/60 dark:text-[#A8A29E]">
            No past roles added yet. Click &ldquo;Add Role&rdquo; to document your field history.
          </p>
        ) : (
          <div className="space-y-3">
            {workHistory.map((item, idx) => (
              <div
                key={item._id || idx}
                className="space-y-3 rounded-2xl border border-stoneborder-light bg-sand-light/35 p-4 dark:border-stoneborder-dark dark:bg-sand-dark/35"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-spruce dark:text-spruce-mint">
                    Experience Entry #{idx + 1}
                  </span>
                  {!disabled && (
                    <button
                      type="button"
                      onClick={() => removeWorkItem(idx)}
                      className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] dark:text-[#FCA5A5] dark:hover:bg-[#411515]"
                    >
                      <TrashBinIcon size={14} />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <Input
                    label="Role / Title"
                    placeholder="Senior Electrician"
                    value={item.title}
                    disabled={disabled}
                    onChange={(e) => updateWorkItem(idx, 'title', e.target.value)}
                  />
                  <Input
                    label="Organization / Self"
                    placeholder="VoltCraft Services"
                    value={item.organization}
                    disabled={disabled}
                    onChange={(e) => updateWorkItem(idx, 'organization', e.target.value)}
                  />
                  <Input
                    label="Duration"
                    placeholder="2020 – 2025"
                    value={item.duration}
                    disabled={disabled}
                    onChange={(e) => updateWorkItem(idx, 'duration', e.target.value)}
                  />
                </div>
                <Input
                  label="Summary"
                  placeholder="Key responsibilities, certifications applied, or project scale"
                  value={item.summary || ''}
                  disabled={disabled}
                  onChange={(e) => updateWorkItem(idx, 'summary', e.target.value)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
