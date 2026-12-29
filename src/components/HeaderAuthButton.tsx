import { LogIn } from 'lucide-react';
import { useEffect, useState } from 'react';

interface SessionUser {
  fullName: string;
  email: string;
  role: string;
}

interface HeaderAuthButtonProps {
  isActive: boolean;
  onClick: () => void;
}

const SESSION_KEY = 'buddycv_session_user_v1';

function readSessionUser(): SessionUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

export function HeaderAuthButton({ isActive, onClick }: HeaderAuthButtonProps) {
  const [user, setUser] = useState<SessionUser | null>(readSessionUser);

  useEffect(() => {
    const sync = () => setUser(readSessionUser());
    window.addEventListener('buddycv-auth-change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('buddycv-auth-change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  if (user) {
    const initials = user.fullName
      .trim()
      .split(/\s+/)
      .slice(-2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');

    return (
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap focus:outline-none ${
          isActive
            ? 'border-[#1D6EC2] bg-[#E6F2FC] text-[#132C52]'
            : 'border-[#D4E5F7] bg-white text-[#132C52] hover:bg-[#F3F8FE]'
        }`}
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#132C52] text-[10px] font-extrabold text-[#F5A623]">
          {initials || 'SV'}
        </span>
        <span className="max-w-[120px] truncate">
          {isActive ? 'Về trang chủ' : user.fullName}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-xl bg-[#132C52] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D6EC2] transition-colors cursor-pointer whitespace-nowrap focus:outline-none"
    >
      <LogIn className="h-3.5 w-3.5" />
      {isActive ? 'Về trang chủ' : 'Đăng nhập'}
    </button>
  );
}