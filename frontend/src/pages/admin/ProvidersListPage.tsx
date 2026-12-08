import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listProvidersApi } from '../../api/admin';
import { listCategoriesApi } from '../../api/categories';
import { parseApiError } from '../../api/client';
import { ApplicationStatus, PaginationMeta, ProviderProfile, ServiceCategory } from '../../types';
import { formatDate, getInitials, resolveUploadUrl } from '../../utils/format';
import { ProviderReviewModal } from '../../components/admin/ProviderReviewModal';
import {
  CategoryEmblem,
  EyeInspectIcon,
  FilterSlidersIcon,
  QueueClipboardIcon,
  SearchLensIcon,
} from '../../components/icons/CustomIcons';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Input } from '../../components/ui/Input';
import { Pagination } from '../../components/ui/Pagination';
import { Select } from '../../components/ui/Select';
import { SkeletonBlock } from '../../components/ui/Skeleton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useToast } from '../../components/ui/ToastProvider';

export const ProvidersListPage: React.FC = () => {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [items, setItems] = useState<ProviderProfile[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(null);

  const [searchText, setSearchText] = useState(searchParams.get('search') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState<ApplicationStatus | 'all'>(
    (searchParams.get('status') as ApplicationStatus | 'all') || 'all'
  );
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [minExperience, setMinExperience] = useState(searchParams.get('minExperience') || '');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'experience_desc' | 'name_asc'>(
    'newest'
  );
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  useEffect(() => {
    listCategoriesApi()
      .then(setCategories)
      .catch(() => { });
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchText);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  const fetchProviders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listProvidersApi({
        search: debouncedSearch || undefined,
        status,
        category: category !== 'all' ? category : undefined,
        city: city.trim() || undefined,
        minExperience: minExperience ? Number(minExperience) : undefined,
        sortBy,
        page,
        limit: 8,
      });
      setItems(res.items);
      setMeta(res.meta);
    } catch (err) {
      showToast('Could not fetch providers', parseApiError(err).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, category, city, minExperience, sortBy, page, showToast]);

  useEffect(() => {
    void fetchProviders();
  }, [fetchProviders]);

  const resetFilters = () => {
    setSearchText('');
    setDebouncedSearch('');
    setStatus('all');
    setCategory('all');
    setCity('');
    setMinExperience('');
    setSortBy('newest');
    setPage(1);
    setSearchParams({});
  };

  const categoryNameMap = new Map(categories.map((c) => [c.slug, c.name]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EC]">
            Provider Applications Directory
          </h1>
          <p className="mt-1 text-sm text-[#57534E] dark:text-[#A8A29E]">
            Search, filter, inspect verification documents, and approve or reject applications.
          </p>
        </div>

        <span className="rounded-full border border-stoneborder-light bg-surface-light px-4 py-1.5 font-mono text-xs font-semibold text-[#57534E] dark:border-stoneborder-dark dark:bg-surface-dark dark:text-[#B5AEA5]">
          {meta.total} Total Matches
        </span>
      </div>

      {/* Filter Toolbar */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-spruce dark:text-spruce-mint">
            <FilterSlidersIcon size={16} />
            <span>Search & Filters</span>
          </div>
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            Reset Filters
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Input
              label="Search Providers"
              placeholder="Name, email, skill, city, or CB-2026-..."
              leftAdornment={<SearchLensIcon size={16} />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>

          <Select
            label="Application Status"
            value={status}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'submitted', label: 'Submitted' },
              { value: 'under_review', label: 'Under Review' },
              { value: 'approved', label: 'Approved' },
              { value: 'rejected', label: 'Changes Requested' },
              { value: 'draft', label: 'Draft' },
            ]}
            onChange={(e) => {
              setStatus(e.target.value as ApplicationStatus | 'all');
              setPage(1);
            }}
          />

          <Select
            label="Service Category"
            value={category}
            options={[
              { value: 'all', label: 'All Categories' },
              ...categories.map((c) => ({ value: c.slug, label: c.name })),
            ]}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          />

          <Select
            label="Sort Order"
            value={sortBy}
            options={[
              { value: 'newest', label: 'Newest First' },
              { value: 'oldest', label: 'Oldest First' },
              { value: 'experience_desc', label: 'Most Experienced' },
              { value: 'name_asc', label: 'Name (A–Z)' },
            ]}
            onChange={(e) => {
              setSortBy(e.target.value as typeof sortBy);
              setPage(1);
            }}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Filter by City"
            placeholder="e.g. Bengaluru, Mumbai"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPage(1);
            }}
          />
          <Input
            label="Min Experience (Years)"
            type="number"
            min="0"
            placeholder="0"
            value={minExperience}
            onChange={(e) => {
              setMinExperience(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </Card>

      {/* Results Table / Cards */}
      {loading ? (
        <div className="space-y-3">
          <SkeletonBlock className="h-20" />
          <SkeletonBlock className="h-20" />
          <SkeletonBlock className="h-20" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<QueueClipboardIcon size={24} />}
          title="No matching providers found"
          description="Try broadening your search terms or clearing active status/category filters."
          action={
            <Button variant="outline" onClick={resetFilters}>
              Clear All Filters
            </Button>
          }
        />
      ) : (
        <Card padded={false} className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-stoneborder-light bg-sand-light/65 text-[11px] font-bold uppercase tracking-wider text-[#57534E] dark:border-stoneborder-dark dark:bg-sand-dark/70 dark:text-[#A8A29E]">
                  <th className="px-5 py-3.5">Provider</th>
                  <th className="px-4 py-3.5">Categories</th>
                  <th className="px-4 py-3.5">Location</th>
                  <th className="px-4 py-3.5">Experience & Docs</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stoneborder-light dark:divide-stoneborder-dark">
                {items.map((provider) => {
                  const avatarSrc = resolveUploadUrl(provider.profilePhoto?.fileUrl);
                  return (
                    <tr
                      key={provider._id}
                      className="transition-colors hover:bg-sand-light/35 dark:hover:bg-sand-dark/35"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {avatarSrc ? (
                            <img
                              src={avatarSrc}
                              alt={provider.fullName}
                              className="h-11 w-11 shrink-0 rounded-xl object-cover border border-stoneborder-light dark:border-stoneborder-dark"
                            />
                          ) : (
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-spruce text-xs font-bold text-[#FAF8F5] dark:bg-spruce-mint dark:text-[#0B1F17]">
                              {getInitials(provider.fullName)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-display font-bold text-[#1C1917] dark:text-[#F5F2EC]">
                              {provider.fullName}
                            </p>
                            <p className="truncate text-xs text-[#57534E] dark:text-[#A8A29E]">
                              {provider.email}
                            </p>
                            <span className="font-mono text-[11px] text-spruce dark:text-spruce-mint">
                              {provider.applicationCode}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {provider.serviceCategories.length > 0 ? (
                            provider.serviceCategories.map((slug) => (
                              <span
                                key={slug}
                                className="inline-flex items-center gap-1 rounded-full bg-spruce-soft px-2.5 py-0.5 text-[11px] font-semibold text-spruce dark:bg-[#15332B] dark:text-[#7CE0C3]"
                              >
                                <CategoryEmblem slug={slug} size={12} />
                                <span>{categoryNameMap.get(slug) || slug}</span>
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-[#78716C]">None</span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-4 text-xs">
                        <p className="font-semibold text-[#1C1917] dark:text-[#F5F2EC]">
                          {provider.location?.city || '—'}
                        </p>
                        <p className="text-[#78716C] dark:text-[#A8A29E]">
                          {provider.location?.state || ''}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-xs">
                        <p className="font-semibold text-[#1C1917] dark:text-[#F5F2EC]">
                          {provider.experienceYears} yrs · {provider.documents?.length || 0} docs
                        </p>
                        <p className="text-[#78716C] dark:text-[#A8A29E]">
                          Updated {formatDate(provider.updatedAt)}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <StatusBadge status={provider.status} size="sm" />
                      </td>

                      <td className="px-5 py-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<EyeInspectIcon size={14} />}
                          onClick={() => setSelectedProviderId(provider._id)}
                        >
                          Review
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-stoneborder-light px-5 py-4 dark:border-stoneborder-dark">
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              limit={meta.limit}
              onPageChange={(nextPage) => setPage(nextPage)}
            />
          </div>
        </Card>
      )}

      <ProviderReviewModal
        providerId={selectedProviderId}
        categories={categories}
        onClose={() => setSelectedProviderId(null)}
        onUpdated={() => void fetchProviders()}
      />
    </div>
  );
};
