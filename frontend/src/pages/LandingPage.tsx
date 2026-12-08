import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listCategoriesApi } from '../api/categories';
import type { CraftBridgeStageInfo } from '../components/landing/CraftBridge3DScene';
import {
  ArrowTrailIcon,
  ArtisanBadgeIcon,
  BrandEmblem,
  CategoryEmblem,
  CheckSealIcon,
  LocationRadarIcon,
  MoonCrescentIcon,
  SunCraftIcon,
  VaultShieldIcon,
} from '../components/icons/CustomIcons';
import { Button } from '../components/ui/Button';
import {
  DepthReveal,
  FloatingLayer3D,
  PerspectiveStage,
  Tilt3DCard,
} from '../components/ui/Motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FALLBACK_CATEGORIES } from '../data/categoriesFallback';
import { ServiceCategory } from '../types';

const CraftBridge3DScene = lazy(() =>
  import('../components/landing/CraftBridge3DScene').then((mod) => ({
    default: mod.CraftBridge3DScene,
  }))
);

const WORKFLOW_STAGES: CraftBridgeStageInfo[] = [
  {
    id: 'trade-profile',
    stepNumber: 1,
    title: 'Trade Profile & Skills',
    shortLabel: 'Trade Profile',
    desc: 'Select service categories, years of experience, and verified work history.',
    metricLabel: '10 Craft Tracks',
  },
  {
    id: 'service-zone',
    stepNumber: 2,
    title: 'Service Zone & Radius',
    shortLabel: 'Service Zone',
    desc: 'Pin your primary city, postal region, and travel coverage radius.',
    metricLabel: 'Geo Coverage',
  },
  {
    id: 'document-vault',
    stepNumber: 3,
    title: 'Document Vault Upload',
    shortLabel: 'Document Vault',
    desc: 'Attach profile photo, Government ID, and trade licenses securely.',
    metricLabel: 'Encrypted KYC',
  },
  {
    id: 'admin-review',
    stepNumber: 4,
    title: 'Admin Review & Approval',
    shortLabel: 'Admin Review',
    desc: 'Track live status updates, respond to remarks, and unlock your badge.',
    metricLabel: 'Audit Verified',
  },
];

const STAGE_ICONS: React.ReactNode[] = [
  <ArtisanBadgeIcon key="stage-icon-1" size={20} />,
  <LocationRadarIcon key="stage-icon-2" size={20} />,
  <VaultShieldIcon key="stage-icon-3" size={20} />,
  <CheckSealIcon key="stage-icon-4" size={20} />,
];

const Scene3DSkeleton: React.FC = () => (
  <div
    className="relative flex h-[380px] w-full flex-col justify-between overflow-hidden rounded-3xl border border-stoneborder-light bg-sand-light p-4 dark:border-stoneborder-dark dark:bg-canvas-dark sm:h-[430px]"
    aria-label="Loading interactive 3D verification diorama"
  >
    <div className="flex items-center justify-between gap-2">
      <div className="h-7 w-36 animate-pulse rounded-2xl bg-surface-light dark:bg-surface-dark motion-reduce:animate-none" />
      <div className="h-7 w-24 animate-pulse rounded-xl bg-surface-light dark:bg-surface-dark motion-reduce:animate-none" />
    </div>

    <div className="mx-auto flex flex-col items-center gap-3">
      <div className="flex h-28 w-28 animate-pulse items-center justify-center rounded-full border-4 border-stoneborder-light bg-surface-light dark:border-stoneborder-dark dark:bg-surface-dark motion-reduce:animate-none">
        <div className="h-12 w-12 rounded-2xl bg-spruce-soft dark:bg-[#15332B]" />
      </div>
      <span className="rounded-full bg-surface-light px-3 py-1 text-[11px] font-semibold text-[#57534E] dark:bg-surface-dark dark:text-[#A8A29E]">
        Initializing 3D Verification Hub...
      </span>
    </div>

    <div className="flex items-center justify-between gap-2">
      <div className="h-9 w-36 animate-pulse rounded-2xl bg-surface-light dark:bg-surface-dark motion-reduce:animate-none" />
      <div className="h-8 w-24 animate-pulse rounded-2xl bg-surface-light dark:bg-surface-dark motion-reduce:animate-none" />
    </div>
  </div>
);

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [activeStage, setActiveStage] = useState<number>(0);

  useEffect(() => {
    let mounted = true;
    listCategoriesApi()
      .then((live) => {
        if (mounted && Array.isArray(live) && live.length > 0) {
          setCategories(live);
        }
      })
      .catch(() => {
        // Fallback categories keep showcase populated when backend is offline
      });
    return () => {
      mounted = false;
    };
  }, []);

  const portalPath = user?.role === 'admin' ? '/admin' : '/provider';
  const displayedCategories = categories.length > 0 ? categories : FALLBACK_CATEGORIES;
  const clampedStage = Math.max(0, Math.min(WORKFLOW_STAGES.length - 1, activeStage));
  const currentStage = WORKFLOW_STAGES[clampedStage];

  return (
    <div className="min-h-screen bg-canvas-light text-[#1C1917] dark:bg-canvas-dark dark:text-[#F5F2EC]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-stoneborder-light bg-surface-light/95 px-4 py-3.5 backdrop-blur-sm dark:border-stoneborder-dark dark:bg-surface-dark/95 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 rounded-xl p-1">
            <BrandEmblem className="text-spruce dark:text-spruce-mint" size={36} />
            <div>
              <span className="block font-display text-lg font-bold tracking-tight">
                CraftBridge
              </span>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-terracotta dark:text-terracotta-coral">
                Provider Onboarding
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stoneborder-light bg-sand-light px-3 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:border-spruce/50 dark:border-stoneborder-dark dark:bg-sand-dark dark:text-[#F5F2EC] dark:hover:border-spruce-mint/50"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <MoonCrescentIcon size={16} /> : <SunCraftIcon size={16} />}
              <span className="hidden sm:inline">{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>

            {user ? (
              <Link to={portalPath}>
                <Button variant="primary" size="sm" rightIcon={<ArrowTrailIcon size={15} />}>
                  Open Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="outline" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">
                    Apply as Provider
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 3D Hero & Interactive Stage Showcase */}
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-8 sm:pb-14 sm:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left Hero Column */}
          <div className="space-y-6 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-spruce/25 bg-spruce-soft px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-spruce dark:border-spruce-mint/30 dark:bg-[#15332B] dark:text-[#7CE0C3]">
              <CheckSealIcon size={15} />
              <span>Trusted Home &amp; Trade Partner Network</span>
            </span>

            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Onboard skilled professionals with transparent verification.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#57534E] dark:text-[#B5AEA5]">
              Service providers register, build rich trade profiles, set coverage zones, and upload
              identity or license credentials in minutes. Verification specialists review every
              dossier with auditable remarks and real-time notifications.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link to={user ? portalPath : '/register'}>
                <Button variant="primary" size="lg" rightIcon={<ArrowTrailIcon size={17} />}>
                  {user ? 'Go to Your Workspace' : 'Start Provider Application'}
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary" size="lg">
                  Sign In / Admin Review Portal
                </Button>
              </Link>
            </div>

            {/* Compact Interactive Stage Selector Pills (1..4) */}
            <div className="pt-2">
              <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-terracotta dark:text-terracotta-coral">
                Inspect 4-Stage 3D Hub
              </p>
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Select onboarding stage in 3D hub"
              >
                {WORKFLOW_STAGES.map((stage, idx) => {
                  const isActive = idx === clampedStage;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => setActiveStage(idx)}
                      aria-pressed={isActive}
                      className={`inline-flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs font-semibold transition-all duration-200 ease-craft ${
                        isActive
                          ? 'border-spruce bg-spruce text-[#FAF8F5] shadow-matte-active dark:border-spruce-mint dark:bg-spruce-mint dark:text-[#0B1F17] dark:shadow-matte-dark-active'
                          : 'border-stoneborder-light bg-surface-light text-[#1C1917] shadow-matte-sm hover:border-terracotta/60 hover:bg-sand-light dark:border-stoneborder-dark dark:bg-surface-dark dark:text-[#F5F2EC] dark:shadow-matte-dark-sm dark:hover:border-terracotta-coral/60 dark:hover:bg-sand-dark'
                      }`}
                    >
                      <span
                        className={`inline-flex h-5 w-5 items-center justify-center rounded-sm font-mono text-[11px] font-bold ${
                          isActive
                            ? 'bg-[#FAF8F5]/20 text-[#FAF8F5] dark:bg-[#0B1F17]/15 dark:text-[#0B1F17]'
                            : 'bg-sand-light text-spruce dark:bg-sand-dark dark:text-spruce-mint'
                        }`}
                      >
                        {stage.stepNumber}
                      </span>
                      <span>{stage.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Hero Column: Interactive WebGL 3D Diorama + Live Caption Strip */}
          <div className="lg:col-span-6">
            <div className="matte-stage-frame space-y-3 p-3 sm:p-4">
              <Suspense fallback={<Scene3DSkeleton />}>
                <CraftBridge3DScene
                  activeStage={clampedStage}
                  onSelectStage={setActiveStage}
                  theme={theme}
                  stages={WORKFLOW_STAGES}
                />
              </Suspense>

              {/* Live Active-Stage Caption Strip */}
              <div
                className="flex flex-col gap-3 rounded-2xl border border-stoneborder-light bg-sand-light p-4 dark:border-stoneborder-dark dark:bg-sand-dark sm:flex-row sm:items-center sm:justify-between"
                aria-live="polite"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-spruce text-[#FAF8F5] shadow-matte-sm dark:bg-spruce-mint dark:text-[#0B1F17] dark:shadow-matte-dark-sm">
                    {STAGE_ICONS[clampedStage]}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-terracotta dark:text-terracotta-coral">
                        Stage 0{currentStage.stepNumber} / 04
                      </span>
                      <span className="rounded-full border border-stoneborder-light bg-surface-light px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#57534E] dark:border-stoneborder-dark dark:bg-surface-dark dark:text-[#B5AEA5]">
                        {currentStage.metricLabel}
                      </span>
                    </div>
                    <h2 className="mt-0.5 font-display text-sm font-bold text-[#1C1917] dark:text-[#F5F2EC]">
                      {currentStage.stepNumber}. {currentStage.title}
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#57534E] dark:text-[#B5AEA5]">
                      {currentStage.desc}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 4-Stage 3D Workflow Cards */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-terracotta dark:text-terracotta-coral">
              4-Stage Verification Workflow
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold">
              Interactive Onboarding Blueprint
            </h2>
            <p className="mt-1 text-sm text-[#57534E] dark:text-[#A8A29E]">
              Select, focus, or hover any stage card to rotate the 3D diorama—or click a pedestal
              directly inside the scene.
            </p>
          </div>
          <span className="matte-pill-elevated inline-flex items-center gap-2 px-3 py-1.5 font-mono text-xs font-semibold text-spruce dark:text-spruce-mint">
            <span className="h-2 w-2 rounded-full bg-spruce dark:bg-spruce-mint" aria-hidden="true" />
            <span>Synced · Stage 0{currentStage.stepNumber}</span>
          </span>
        </div>

        <PerspectiveStage>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STAGES.map((stage, idx) => {
              const isActive = idx === clampedStage;
              return (
                <DepthReveal key={stage.id} delayMs={idx * 65} className="h-full">
                  <div
                    className="h-full preserve-3d"
                    onFocus={() => setActiveStage(idx)}
                  >
                    <Tilt3DCard
                      active={isActive}
                      ariaPressed={isActive}
                      onClick={() => setActiveStage(idx)}
                      onMouseEnter={() => setActiveStage(idx)}
                      className="flex h-full flex-col justify-between gap-4 p-5"
                    >
                      <div className="flex items-start justify-between gap-3 preserve-3d">
                        <FloatingLayer3D depth="lg">
                          <div
                            className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors duration-200 ${
                              isActive
                                ? 'bg-spruce text-[#FAF8F5] shadow-matte-sm dark:bg-spruce-mint dark:text-[#0B1F17] dark:shadow-matte-dark-sm'
                                : 'bg-spruce-soft text-spruce dark:bg-[#15332B] dark:text-[#7CE0C3]'
                            }`}
                          >
                            {STAGE_ICONS[idx]}
                          </div>
                        </FloatingLayer3D>

                        <FloatingLayer3D depth="sm">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-1 font-mono text-[11px] font-bold ${
                              isActive
                                ? 'bg-terracotta text-[#FAF8F5] dark:bg-terracotta-coral dark:text-[#1C120E]'
                                : 'bg-sand-light text-[#57534E] dark:bg-sand-dark dark:text-[#B5AEA5]'
                            }`}
                          >
                            {isActive ? 'Focused · ' : ''}0{stage.stepNumber}
                          </span>
                        </FloatingLayer3D>
                      </div>

                      <FloatingLayer3D depth="md">
                        <div>
                          <h3 className="font-display text-base font-bold text-[#1C1917] dark:text-[#F5F2EC]">
                            {stage.stepNumber}. {stage.title}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
                            {stage.desc}
                          </p>
                        </div>
                      </FloatingLayer3D>

                      <FloatingLayer3D depth="sm">
                        <div className="flex items-center justify-between border-t border-stoneborder-light pt-3 dark:border-stoneborder-dark">
                          <span className="font-mono text-[11px] font-semibold text-[#57534E] dark:text-[#B5AEA5]">
                            {stage.metricLabel}
                          </span>
                          <span
                            className={`text-[11px] font-bold ${
                              isActive
                                ? 'text-spruce dark:text-spruce-mint'
                                : 'text-terracotta dark:text-terracotta-coral'
                            }`}
                          >
                            {isActive ? 'Active in 3D' : 'View Stage'}
                          </span>
                        </div>
                      </FloatingLayer3D>
                    </Tilt3DCard>
                  </div>
                </DepthReveal>
              );
            })}
          </div>
        </PerspectiveStage>
      </section>

      {/* 3D Supported Service Categories Grid */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-spruce dark:text-spruce-mint">
              Curated Trade Tracks
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold">Supported Service Categories</h2>
            <p className="mt-1 text-sm text-[#57534E] dark:text-[#A8A29E]">
              Specialized onboarding tracks across residential trades and wellness services
            </p>
          </div>
          <span className="matte-pill-elevated inline-flex items-center px-3 py-1.5 font-mono text-xs font-semibold text-[#57534E] dark:text-[#B5AEA5]">
            {displayedCategories.length} Verified Tracks
          </span>
        </div>

        <PerspectiveStage>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {displayedCategories.map((cat, idx) => (
              <DepthReveal key={cat.slug} delayMs={idx * 40} className="h-full">
                <Tilt3DCard
                  maxTiltDeg={8}
                  className="group flex h-full flex-col justify-between gap-3.5 p-4"
                >
                  <div className="flex items-start justify-between gap-2 preserve-3d">
                    <FloatingLayer3D depth="lg">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-spruce-soft text-spruce shadow-matte-sm transition-colors duration-200 group-hover:bg-spruce group-hover:text-[#FAF8F5] dark:bg-[#15332B] dark:text-[#7CE0C3] dark:shadow-matte-dark-sm dark:group-hover:bg-spruce-mint dark:group-hover:text-[#0B1F17]">
                        <CategoryEmblem slug={cat.slug} size={22} />
                      </div>
                    </FloatingLayer3D>
                    <FloatingLayer3D depth="sm">
                      <span className="rounded-full bg-sand-light px-2 py-0.5 font-mono text-[10px] font-semibold text-[#78716C] dark:bg-sand-dark dark:text-[#A8A29E]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </FloatingLayer3D>
                  </div>

                  <FloatingLayer3D depth="md">
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#1C1917] dark:text-[#F5F2EC]">
                        {cat.name}
                      </h3>
                      <p className="mt-1 text-xs leading-snug text-[#57534E] dark:text-[#A8A29E]">
                        {cat.tagline}
                      </p>
                    </div>
                  </FloatingLayer3D>

                  <FloatingLayer3D depth="sm">
                    <div className="space-y-2 pt-1">
                      <p className="text-[11px] font-medium leading-snug text-[#78716C] dark:text-[#A8A29E]">
                        {cat.recommendedCert}
                      </p>
                      <span className="inline-flex w-fit rounded-full bg-sand-light px-2.5 py-1 font-mono text-[11px] font-semibold text-[#57534E] dark:bg-sand-dark dark:text-[#B5AEA5]">
                        {cat.avgRateHint}
                      </span>
                    </div>
                  </FloatingLayer3D>
                </Tilt3DCard>
              </DepthReveal>
            ))}
          </div>
        </PerspectiveStage>
      </section>

      {/* Matte-Craft Footer */}
      <footer className="border-t border-stoneborder-light bg-surface-light px-4 py-6 dark:border-stoneborder-dark dark:bg-surface-dark sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandEmblem className="text-spruce dark:text-spruce-mint" size={26} />
            <span className="font-display text-sm font-bold">CraftBridge</span>
            <span className="text-xs text-[#78716C] dark:text-[#A8A29E]">
              Matte-Craft Service Partner Verification
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link
              to="/register"
              className="rounded-xl px-2.5 py-1.5 text-spruce transition-colors hover:bg-spruce-soft dark:text-spruce-mint dark:hover:bg-[#15332B]"
            >
              Apply as Provider
            </Link>
            <Link
              to="/login"
              className="rounded-xl px-2.5 py-1.5 text-[#57534E] transition-colors hover:bg-sand-light hover:text-[#1C1917] dark:text-[#B5AEA5] dark:hover:bg-sand-dark dark:hover:text-[#F5F2EC]"
            >
              Reviewer &amp; Provider Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
