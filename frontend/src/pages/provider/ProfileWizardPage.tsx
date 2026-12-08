import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listCategoriesApi } from '../../api/categories';
import { parseApiError } from '../../api/client';
import { getMyProfileApi, updateMyProfileApi } from '../../api/provider';
import { useAuth } from '../../context/AuthContext';
import { ServiceCategory, WorkHistoryItem } from '../../types';
import { profileFormSchema } from '../../utils/validation';
import {
  ArrowTrailIcon,
  ArtisanBadgeIcon,
  CheckSealIcon,
  LocationRadarIcon,
  LockShieldIcon,
  ToolsCraftIcon,
} from '../../components/icons/CustomIcons';
import { CategoryPicker } from '../../components/provider/CategoryPicker';
import { SkillsExperienceEditor } from '../../components/provider/SkillsExperienceEditor';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { SkeletonBlock } from '../../components/ui/Skeleton';
import { Textarea } from '../../components/ui/Textarea';
import { useToast } from '../../components/ui/ToastProvider';

type WizardTab = 'identity' | 'categories' | 'skills' | 'location';

export const ProfileWizardPage: React.FC = () => {
  const { profile, setProviderSnapshot } = useAuth();
  const { showToast } = useToast();

  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<WizardTab>('identity');

  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [experienceYears, setExperienceYears] = useState('0');
  const [serviceCategories, setServiceCategories] = useState<string[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>(['English']);
  const [workHistory, setWorkHistory] = useState<WorkHistoryItem[]>([]);
  const [location, setLocation] = useState({
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    serviceRadiusKm: 15,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    Promise.all([getMyProfileApi(), listCategoriesApi()])
      .then(([profRes, cats]) => {
        const p = profRes.profile;
        setProviderSnapshot(p, profRes.completeness);
        setCategories(cats);
        setFullName(p.fullName || '');
        setBusinessName(p.businessName || '');
        setPhone(p.phone || '');
        setBio(p.bio || '');
        setHourlyRate(p.hourlyRate ? String(p.hourlyRate) : '');
        setExperienceYears(String(p.experienceYears ?? 0));
        setServiceCategories(p.serviceCategories || []);
        setSkills(p.skills || []);
        setLanguages(p.languages?.length ? p.languages : ['English']);
        setWorkHistory(p.workHistory || []);
        setLocation({
          addressLine: p.location?.addressLine || '',
          city: p.location?.city || '',
          state: p.location?.state || '',
          postalCode: p.location?.postalCode || '',
          country: p.location?.country || 'India',
          serviceRadiusKm: p.location?.serviceRadiusKm || 15,
        });
      })
      .catch((err) => {
        showToast('Failed to load profile', parseApiError(err).message, 'error');
      })
      .finally(() => setLoading(false));
  }, [setProviderSnapshot, showToast]);

  const isLocked = profile?.status === 'approved';

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isLocked) return;

    const validationResult = profileFormSchema.safeParse({
      fullName,
      businessName,
      phone,
      bio,
      hourlyRate,
      experienceYears,
      ...location,
    });

    const nextErrors: Record<string, string> = {};
    if (!validationResult.success) {
      for (const issue of validationResult.error.issues) {
        const key = String(issue.path[0] || '');
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
    }

    if (serviceCategories.length === 0) {
      nextErrors.serviceCategories = 'Select at least one service category';
    }
    if (skills.length === 0) {
      nextErrors.skills = 'Add at least one core technical skill';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.fullName || nextErrors.phone || nextErrors.bio) {
        setActiveTab('identity');
      } else if (nextErrors.serviceCategories) {
        setActiveTab('categories');
      } else if (nextErrors.skills || nextErrors.experienceYears) {
        setActiveTab('skills');
      } else {
        setActiveTab('location');
      }
      showToast('Please review highlighted fields', 'Some required fields need attention.', 'error');
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const cleanedWorkHistory = workHistory
        .filter((w) => w.title.trim() && w.organization.trim() && w.duration.trim())
        .map((w) => ({
          title: w.title.trim(),
          organization: w.organization.trim(),
          duration: w.duration.trim(),
          summary: w.summary?.trim() || '',
        }));

      const updated = await updateMyProfileApi({
        fullName: fullName.trim(),
        businessName: businessName.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
        hourlyRate: hourlyRate.trim() ? Number(hourlyRate) : null,
        experienceYears: Number(experienceYears) || 0,
        serviceCategories,
        skills,
        languages,
        workHistory: cleanedWorkHistory,
        location: {
          ...location,
          serviceRadiusKm: Number(location.serviceRadiusKm) || 15,
        },
      });
      setProviderSnapshot(updated.profile, updated.completeness);
      showToast('Profile saved!', `Completion is now ${updated.completeness.percentage}%.`, 'success');
    } catch (err) {
      const apiErr = parseApiError(err, 'Failed to save profile');
      showToast('Save failed', apiErr.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <SkeletonBlock className="h-14 w-full" />
        <SkeletonBlock className="h-96 w-full" />
      </div>
    );
  }

  const tabs: Array<{ id: WizardTab; label: string; icon: React.ReactNode }> = [
    { id: 'identity', label: '1. Identity & Bio', icon: <ArtisanBadgeIcon size={17} /> },
    { id: 'categories', label: '2. Categories', icon: <CheckSealIcon size={17} /> },
    { id: 'skills', label: '3. Skills & Experience', icon: <ToolsCraftIcon size={17} /> },
    { id: 'location', label: '4. Service Location', icon: <LocationRadarIcon size={17} /> },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-6" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EC]">
            Provider Onboarding Profile
          </h1>
          <p className="mt-1 text-sm text-[#57534E] dark:text-[#A8A29E]">
            Complete all four sections below before uploading verification documents.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/provider/documents">
            <Button variant="outline" rightIcon={<ArrowTrailIcon size={15} />}>
              Next: Photo & Docs
            </Button>
          </Link>
          {!isLocked && (
            <Button type="submit" variant="primary" isLoading={saving}>
              Save Profile
            </Button>
          )}
        </div>
      </div>

      {isLocked && (
        <div className="flex items-center gap-3 rounded-2xl border border-[#86EFAC] bg-[#DCFCE7] p-4 text-sm font-semibold text-[#166534] dark:border-[#1E5D38] dark:bg-[#103821] dark:text-[#86EFAC]">
          <LockShieldIcon size={20} />
          <span>
            Profile editing is locked because your provider application has already been approved.
          </span>
        </div>
      )}

      {/* Tab Bar */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-colors ${activeTab === tab.id
              ? 'border-spruce bg-spruce text-[#FAF8F5] dark:border-spruce-mint dark:bg-spruce-mint dark:text-[#0B1F17]'
              : 'border-stoneborder-light bg-surface-light text-[#57534E] hover:bg-sand-light dark:border-stoneborder-dark dark:bg-surface-dark dark:text-[#B5AEA5] dark:hover:bg-sand-dark'
              }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Section 1: Identity */}
      {activeTab === 'identity' && (
        <Card className="space-y-5">
          <CardHeader
            title="Personal & Business Identity"
            subtitle="Tell customers and reviewers who you are and the services you take pride in"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Legal Name"
              required
              disabled={isLocked}
              value={fullName}
              error={errors.fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <Input
              label="Trading / Business Name (Optional)"
              disabled={isLocked}
              placeholder="e.g. VoltCraft Electricals"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
            />
            <Input
              label="Contact Phone"
              required
              disabled={isLocked}
              placeholder="+91 98450 11223"
              value={phone}
              error={errors.phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Input
              label="Base Hourly Rate (USD / Optional)"
              type="number"
              min="0"
              disabled={isLocked}
              placeholder="45"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
            />
          </div>

          <Textarea
            label="Professional Bio & Summary"
            required
            rows={4}
            disabled={isLocked}
            placeholder="Describe your specialty, years in the field, safety standards, and typical residential or commercial jobs..."
            value={bio}
            error={errors.bio}
            hint="Minimum 20 characters required for verification review."
            onChange={(e) => setBio(e.target.value)}
          />

          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              rightIcon={<ArrowTrailIcon size={15} />}
              onClick={() => setActiveTab('categories')}
            >
              Continue to Categories
            </Button>
          </div>
        </Card>
      )}

      {/* Section 2: Categories */}
      {activeTab === 'categories' && (
        <Card className="space-y-5">
          <CardHeader
            title="Select Service Categories"
            subtitle="Pick one or more primary trades you are qualified to fulfill"
            action={
              <span className="rounded-full bg-sand-light px-3 py-1 text-xs font-semibold text-[#57534E] dark:bg-sand-dark dark:text-[#B5AEA5]">
                {serviceCategories.length} selected
              </span>
            }
          />

          {errors.serviceCategories && (
            <p className="rounded-xl bg-[#FEE2E2] px-3.5 py-2 text-xs font-semibold text-[#991B1B] dark:bg-[#411515] dark:text-[#FCA5A5]">
              {errors.serviceCategories}
            </p>
          )}

          <CategoryPicker
            categories={categories}
            selected={serviceCategories}
            disabled={isLocked}
            onChange={(next) => {
              setServiceCategories(next);
              if (errors.serviceCategories) {
                setErrors((prev) => ({ ...prev, serviceCategories: '' }));
              }
            }}
          />

          <div className="flex justify-between pt-2">
            <Button type="button" variant="ghost" onClick={() => setActiveTab('identity')}>
              Back
            </Button>
            <Button
              type="button"
              variant="outline"
              rightIcon={<ArrowTrailIcon size={15} />}
              onClick={() => setActiveTab('skills')}
            >
              Continue to Skills & Experience
            </Button>
          </div>
        </Card>
      )}

      {/* Section 3: Skills & Experience */}
      {activeTab === 'skills' && (
        <Card className="space-y-5">
          <CardHeader
            title="Skills & Field Experience"
            subtitle="Highlight your hands-on specialties, spoken languages, and career track"
          />

          <div className="max-w-xs">
            <Input
              label="Total Years of Experience"
              type="number"
              min="0"
              max="60"
              required
              disabled={isLocked}
              value={experienceYears}
              error={errors.experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
            />
          </div>

          {errors.skills && (
            <p className="rounded-xl bg-[#FEE2E2] px-3.5 py-2 text-xs font-semibold text-[#991B1B] dark:bg-[#411515] dark:text-[#FCA5A5]">
              {errors.skills}
            </p>
          )}

          <SkillsExperienceEditor
            skills={skills}
            languages={languages}
            workHistory={workHistory}
            disabled={isLocked}
            onSkillsChange={(next) => {
              setSkills(next);
              if (errors.skills) setErrors((prev) => ({ ...prev, skills: '' }));
            }}
            onLanguagesChange={setLanguages}
            onWorkHistoryChange={setWorkHistory}
          />

          <div className="flex justify-between pt-2">
            <Button type="button" variant="ghost" onClick={() => setActiveTab('categories')}>
              Back
            </Button>
            <Button
              type="button"
              variant="outline"
              rightIcon={<ArrowTrailIcon size={15} />}
              onClick={() => setActiveTab('location')}
            >
              Continue to Service Location
            </Button>
          </div>
        </Card>
      )}

      {/* Section 4: Service Location */}
      {activeTab === 'location' && (
        <Card className="space-y-5">
          <CardHeader
            title="Service Coverage Location"
            subtitle="Define your dispatch base and maximum travel radius for job matching"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input
                label="Street Address / Neighborhood Base"
                required
                disabled={isLocked}
                placeholder="42, 4th Cross, Koramangala"
                value={location.addressLine}
                error={errors.addressLine}
                onChange={(e) => setLocation({ ...location, addressLine: e.target.value })}
              />
            </div>
            <Input
              label="City"
              required
              disabled={isLocked}
              placeholder="Bengaluru"
              value={location.city}
              error={errors.city}
              onChange={(e) => setLocation({ ...location, city: e.target.value })}
            />
            <Input
              label="State / Region"
              required
              disabled={isLocked}
              placeholder="Karnataka"
              value={location.state}
              error={errors.state}
              onChange={(e) => setLocation({ ...location, state: e.target.value })}
            />
            <Input
              label="Postal / PIN Code"
              required
              disabled={isLocked}
              placeholder="560034"
              value={location.postalCode}
              error={errors.postalCode}
              onChange={(e) => setLocation({ ...location, postalCode: e.target.value })}
            />
            <Input
              label="Country"
              required
              disabled={isLocked}
              value={location.country}
              error={errors.country}
              onChange={(e) => setLocation({ ...location, country: e.target.value })}
            />
          </div>

          <div className="space-y-2 rounded-2xl border border-stoneborder-light bg-sand-light/45 p-4 dark:border-stoneborder-dark dark:bg-sand-dark/45">
            <div className="flex items-center justify-between">
              <label
                htmlFor="service-radius"
                className="text-xs font-semibold uppercase tracking-wide text-[#57534E] dark:text-[#B5AEA5]"
              >
                Travel Service Radius
              </label>
              <span className="rounded-full bg-spruce px-3 py-1 font-mono text-xs font-bold text-[#FAF8F5] dark:bg-spruce-mint dark:text-[#0B1F17]">
                {location.serviceRadiusKm} km
              </span>
            </div>
            <input
              id="service-radius"
              type="range"
              min={2}
              max={100}
              disabled={isLocked}
              value={location.serviceRadiusKm}
              onChange={(e) =>
                setLocation({ ...location, serviceRadiusKm: Number(e.target.value) })
              }
              className="w-full cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#78716C]">
              <span>2 km (Hyper-local)</span>
              <span>50 km (Metro)</span>
              <span>100 km (Regional)</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={() => setActiveTab('skills')}>
              Back
            </Button>
            <div className="flex flex-wrap gap-2.5">
              {!isLocked && (
                <Button type="submit" variant="primary" isLoading={saving}>
                  Save Complete Profile
                </Button>
              )}
              <Link to="/provider/documents">
                <Button variant="secondary" rightIcon={<ArrowTrailIcon size={15} />}>
                  Go to Photo & Documents
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      )}
    </form>
  );
};
