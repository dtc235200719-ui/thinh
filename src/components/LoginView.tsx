import { CheckCircle2, KeyRound, LogIn, LogOut, ShieldCheck, UserCheck, UserPlus } from 'lucide-react';
import { type FormEvent, useState } from 'react';

interface AuthUser {
  fullName: string;
  email: string;
  role: string;
}

const API_BASE = 'http://127.0.0.1:8000';
const SESSION_KEY = 'buddycv_session_user_v1';

function loadSessionUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function LoginView() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [user, setUser] = useState<AuthUser | null>(loadSessionUser);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body =
        mode === 'register' ? { fullName, email, password } : { email, password };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data?.detail || 'Có lỗi xảy ra, vui lòng kiểm tra lại thông tin.');
        return;
      }

      const loggedUser = data.user as AuthUser;
      localStorage.setItem(SESSION_KEY, JSON.stringify(loggedUser));
      window.dispatchEvent(new Event('buddycv-auth-change'));
      setUser(loggedUser);
      setPassword('');
      setSuccess(
        mode === 'register'
          ? 'Tạo tài khoản thành công! Mật khẩu đã được băm scrypt và lưu vào .data/auth_users.json.'
          : 'Đăng nhập thành công!',
      );
    } catch {
      setError(
        'Không kết nối được Backend Python. Kiểm tra Terminal đang chạy python backend/main.py ở cổng 8000.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(SESSION_KEY);
    window.dispatchEvent(new Event('buddycv-auth-change'));
    setUser(null);
    setSuccess('');
    setError('');
  };

  return (
    <section className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-[#D4E5F7] bg-white shadow-sm grid md:grid-cols-2">
      {/* Cột trái */}
      <div className="midnight-stage p-8 text-white flex flex-col justify-between gap-6">
        <div className="space-y-4">
          <div>
            <p className="font-display text-2xl font-extrabold">
              BuddyCV<span className="text-[#F5A623]">.</span>
            </p>
            <p className="text-xs font-semibold text-[#9EC9F2]">Người bạn đồng hành CV</p>
          </div>
          <h1 className="font-display text-3xl font-extrabold leading-tight">
            Đăng nhập bảo mật cùng Cún Buddy
          </h1>
          <p className="text-sm text-[#D4E5F7] leading-relaxed">
            Kết nối trực tiếp với Backend Python FastAPI tại máy tính của bạn — tài khoản đăng ký
            được lưu thật bằng mật khẩu băm một chiều (scrypt + salt).
          </p>
        </div>
        <p className="text-xs font-semibold text-[#9EC9F2] flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-[#F5A623]" />
          FastAPI Backend · http://127.0.0.1:8000
        </p>
      </div>

      {/* Cột phải */}
      <div className="p-8 flex flex-col justify-center">
        {user ? (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#132C52] text-[#F5A623]">
                <UserCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-emerald-600">Đang đăng nhập</p>
                <h2 className="font-display text-xl font-bold text-[#132C52]">{user.fullName}</h2>
              </div>
            </div>

            {success && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <div className="rounded-xl border border-[#E6F2FC] bg-[#F8FBFF] p-4 space-y-1.5 text-xs text-[#4B6285]">
              <p>
                Email: <strong className="text-[#132C52]">{user.email}</strong>
              </p>
              <p>
                Vai trò:{' '}
                <strong className="text-[#1D6EC2]">
                  {user.role === 'student' ? 'Sinh viên' : user.role}
                </strong>
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4E5F7] bg-white px-4 py-3 text-sm font-bold text-[#132C52] hover:bg-[#F3F8FE] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Đăng xuất
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="inline-flex rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 cursor-pointer ${
                  mode === 'login' ? 'bg-[#132C52] text-white' : 'text-[#4B6285]'
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 cursor-pointer ${
                  mode === 'register' ? 'bg-[#132C52] text-white' : 'text-[#4B6285]'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                Đăng ký
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Họ và tên (vd: Nguyễn Quang Minh)"
                  className="w-full rounded-xl border border-[#D4E5F7] bg-white px-4 py-3 text-sm outline-none focus:border-[#1D6EC2]"
                />
              )}

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email tài khoản (vd: quangminh.nguyen@hust.edu.vn)"
                className="w-full rounded-xl border border-[#D4E5F7] bg-white px-4 py-3 text-sm outline-none focus:border-[#1D6EC2]"
              />

              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7E96B8]" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mật khẩu (ít nhất 8 ký tự)"
                  className="w-full rounded-xl border border-[#D4E5F7] bg-white pl-10 pr-4 py-3 text-sm outline-none focus:border-[#1D6EC2]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#132C52] px-4 py-3 text-sm font-bold text-white hover:bg-[#1D6EC2] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading
                  ? 'Đang xử lý...'
                  : mode === 'register'
                    ? 'Tạo tài khoản mới'
                    : 'Đăng nhập ngay'}
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}