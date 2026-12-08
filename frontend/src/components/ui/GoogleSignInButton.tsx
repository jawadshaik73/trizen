import React, { useEffect, useRef, useState } from 'react';
import { GoogleMarkIcon } from '../icons/CustomIcons';
import { useToast } from './ToastProvider';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (cfg: {
            client_id: string;
            callback: (res: { credential?: string }) => void;
          }) => void;
          renderButton: (
            el: HTMLElement,
            options: { theme?: string; size?: string; shape?: string; width?: string }
          ) => void;
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  onSuccessToken: (idToken: string) => Promise<void>;
  label?: string;
}

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  onSuccessToken,
  label = 'Continue with Google',
}) => {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [gsiReady, setGsiReady] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (!clientId) return;

    const initGoogle = () => {
      if (!window.google?.accounts?.id || !containerRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response.credential) {
            void onSuccessToken(response.credential);
          }
        },
      });
      containerRef.current.replaceChildren();
      window.google.accounts.id.renderButton(containerRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        width: '320',
      });
      setGsiReady(true);
    };

    if (window.google?.accounts?.id) {
      initGoogle();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGoogle;
    document.body.appendChild(script);
  }, [clientId, onSuccessToken]);

  if (clientId && gsiReady) {
    return <div ref={containerRef} className="flex justify-center" />;
  }

  return (
    <div className="space-y-1.5">
      <div ref={containerRef} className="hidden" />
      <button
        type="button"
        onClick={() =>
          showToast(
            'Google OAuth Ready (Needs Client ID)',
            'Set VITE_GOOGLE_CLIENT_ID and GOOGLE_CLIENT_ID in .env to enable live Google Sign-In.',
            'info'
          )
        }
        className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-stoneborder-light bg-surface-light px-4 py-2.5 text-sm font-semibold text-[#1C1917] transition-colors hover:bg-sand-light dark:border-stoneborder-dark dark:bg-[#141210] dark:text-[#F5F2EC] dark:hover:bg-sand-dark"
      >
        <GoogleMarkIcon size={18} />
        <span>{label}</span>
      </button>
    </div>
  );
};
