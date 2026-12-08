import React, { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { listNotificationsApi, markAllNotificationsReadApi } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { NotificationItem } from '../../types';
import { formatDateTime, getInitials, resolveUploadUrl } from '../../utils/format';
import {
  AnalyticsBarsIcon,
  ArtisanBadgeIcon,
  BellInboxIcon,
  BrandEmblem,
  CloseCrossIcon,
  CompassOverviewIcon,
  LogoutDoorIcon,
  MoonCrescentIcon,
  QueueClipboardIcon,
  SunCraftIcon,
  VaultShieldIcon,
} from '../icons/CustomIcons';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/ToastProvider';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await listNotificationsApi();
      setNotifications(res.items);
      setUnreadCount(res.unreadCount);
    } catch {
      // Non-blocking
    }
  }, [user]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleOpenNotifications = () => {
    setNotifOpen(true);
    void loadNotifications();
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsReadApi();
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      showToast('Could not update alerts', 'Please try again in a moment.', 'error');
    }
  };

  const navItems =
    user?.role === 'admin'
      ? [
        { to: '/admin', label: 'Ops Dashboard', icon: <AnalyticsBarsIcon size={19} />, end: true },
        {
          to: '/admin/providers',
          label: 'Provider Applications',
          icon: <QueueClipboardIcon size={19} />,
          end: false,
        },
      ]
      : [
        {
          to: '/provider',
          label: 'Overview & Status',
          icon: <CompassOverviewIcon size={19} />,
          end: true,
        },
        {
          to: '/provider/profile',
          label: 'Complete Profile',
          icon: <ArtisanBadgeIcon size={19} />,
          end: false,
        },
        {
          to: '/provider/documents',
          label: 'Photo & Documents',
          icon: <VaultShieldIcon size={19} />,
          end: false,
        },
      ];

  const avatarSrc = resolveUploadUrl(profile?.profilePhoto?.fileUrl || user?.avatarUrl);

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="space-y-6">
        <Link
          to={user?.role === 'admin' ? '/admin' : '/provider'}
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-3 rounded-2xl p-1.5"
        >
          <BrandEmblem className="text-spruce dark:text-spruce-mint" size={38} />
          <div>
            <span className="block font-display text-lg font-bold tracking-tight text-[#1C1917] dark:text-[#F5F2EC]">
              CraftBridge
            </span>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-terracotta dark:text-terracotta-coral">
              {user?.role === 'admin' ? 'Verification Ops' : 'Provider Portal'}
            </span>
          </div>
        </Link>

        <nav className="space-y-1.5" aria-label="Primary Navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${isActive
                  ? 'bg-spruce text-[#FAF8F5] dark:bg-spruce-mint dark:text-[#0B1F17]'
                  : 'text-[#57534E] hover:bg-sand-light hover:text-[#1C1917] dark:text-[#B5AEA5] dark:hover:bg-sand-dark dark:hover:text-[#F5F2EC]'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-3 border-t border-stoneborder-light pt-4 dark:border-stoneborder-dark">
        <div className="flex items-center gap-3 rounded-2xl bg-sand-light p-3 dark:bg-sand-dark">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={user?.name}
              className="h-10 w-10 shrink-0 rounded-xl object-cover border border-stoneborder-light dark:border-stoneborder-dark"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-spruce text-xs font-bold text-[#FAF8F5] dark:bg-spruce-mint dark:text-[#0B1F17]">
              {getInitials(user?.name)}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#1C1917] dark:text-[#F5F2EC]">
              {user?.name}
            </p>
            <p className="truncate text-xs text-[#57534E] dark:text-[#A8A29E]">{user?.email}</p>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full justify-start"
          leftIcon={<LogoutDoorIcon size={17} />}
          onClick={() => {
            logout();
            navigate('/login');
          }}
        >
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas-light dark:bg-canvas-dark">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-stoneborder-light bg-surface-light dark:border-stoneborder-dark dark:bg-surface-dark lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-[#1C1917]/55 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="h-full w-72 rounded-r-3xl border-r border-stoneborder-light bg-surface-light dark:border-stoneborder-dark dark:bg-surface-dark"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end px-4 pt-4">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl bg-sand-light p-2 text-[#57534E] dark:bg-sand-dark dark:text-[#B5AEA5]"
                aria-label="Close navigation menu"
              >
                <CloseCrossIcon size={16} />
              </button>
            </div>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-stoneborder-light bg-canvas-light/95 px-4 py-3 backdrop-blur-sm dark:border-stoneborder-dark dark:bg-canvas-dark/95 sm:px-8">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-xl border border-stoneborder-light bg-surface-light px-3 py-2 text-xs font-semibold text-[#1C1917] dark:border-stoneborder-dark dark:bg-surface-dark dark:text-[#F5F2EC] lg:hidden"
              >
                Menu
              </button>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C] dark:text-[#A8A29E]">
                  {user?.role === 'admin'
                    ? 'Admin Verification Control'
                    : profile?.applicationCode
                      ? `Application Ref · ${profile.applicationCode}`
                      : 'Service Partner Onboarding'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleOpenNotifications}
                className="relative inline-flex items-center gap-2 rounded-xl border border-stoneborder-light bg-surface-light px-3 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:bg-sand-light dark:border-stoneborder-dark dark:bg-surface-dark dark:text-[#F5F2EC] dark:hover:bg-sand-dark"
                aria-label="Open notifications"
              >
                <BellInboxIcon size={18} />
                <span className="hidden sm:inline">Alerts</span>
                {unreadCount > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-terracotta px-1.5 text-[11px] font-bold text-[#FAF8F5] dark:bg-terracotta-coral dark:text-[#1C120E]">
                    {unreadCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stoneborder-light bg-surface-light px-3 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:bg-sand-light dark:border-stoneborder-dark dark:bg-surface-dark dark:text-[#F5F2EC] dark:hover:bg-sand-dark"
                aria-label="Toggle dark mode"
              >
                {theme === 'light' ? <MoonCrescentIcon size={17} /> : <SunCraftIcon size={17} />}
                <span className="hidden sm:inline">{theme === 'light' ? 'Dark' : 'Light'}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>

      {/* Notification Outbox Modal */}
      <Modal
        isOpen={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="Notifications & Email Outbox"
        subtitle="Real-time status updates and verification messages dispatched for your account"
      >
        <div className="space-y-4">
          {notifications.length > 0 && unreadCount > 0 && (
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
                Mark all as read
              </Button>
            </div>
          )}

          {notifications.length === 0 ? (
            <p className="rounded-2xl bg-sand-light p-6 text-center text-sm text-[#57534E] dark:bg-sand-dark dark:text-[#A8A29E]">
              No notifications dispatched yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <div
                  key={n._id}
                  className={`rounded-2xl border p-4 ${n.isRead
                    ? 'border-stoneborder-light bg-surface-light dark:border-stoneborder-dark dark:bg-[#141210]'
                    : 'border-spruce/40 bg-spruce-soft/45 dark:border-spruce-mint/40 dark:bg-[#15332B]/70'
                    }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F2EC]">
                      {n.subject}
                    </span>
                    <span className="rounded-full bg-sand-light px-2.5 py-0.5 text-[11px] font-semibold text-[#57534E] dark:bg-sand-dark dark:text-[#B5AEA5]">
                      {n.deliveryChannel === 'smtp' ? 'Email Sent' : 'In-App Log'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#57534E] dark:text-[#B5AEA5]">
                    {n.bodyPreview}
                  </p>
                  <p className="mt-2 text-[11px] text-[#78716C] dark:text-[#8E867D]">
                    {formatDateTime(n.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};
