import {
  Award,
  BookOpen,
  CheckCircle2,
  Database,
  FileText,
  Mail,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

interface StudentProfile {
  fullName: string;
  email: string;
  school: string;
  major: string;
  year: string;
  gpa: string;
  targetRole: string;
  summary: string;
  projectNote: string;
  skills: string[];
}

interface SessionUser {
  fullName: string;
  email: string;
  role: string;
}

const API_BASE = 'http://127.0.0.1:8000';
const STORAGE_KEY = 'buddycv_student_profile_v1';
const SESSION_KEY = 'buddycv_session_user_v1';

const DEFAULT_PROFILE: StudentProfile = {
  fullName: 'Nguyễn Minh Anh',
  email: 'minhanh.dev@gmail.com',
  school: 'ĐH CNTT & Truyền thông Thái Nguyên',
  major: 'Công nghệ thông tin',
  year: 'Năm 4',
  gpa: '3.45',
  targetRole: 'Thực tập sinh Frontend Developer (React)',
  summary:
    'Sinh viên năm 4 yêu thích xây dựng giao diện web sạch, tối ưu trải nghiệm người dùng bằng React, TypeScript và Tailwind CSS.',
  projectNote:
    'BuddyCV — Website tuyển dụng sinh viên tích hợp chấm điểm CV, biểu đồ sàng lọc Recharts và bản đồ Google Maps.',
  skills: ['React', 'TypeScript', 'Tailwind CSS', 'SQL', 'Python'],
};

const APPLIED_HISTORY = [
  {
    company: 'FPT Software',
    role: 'Thực tập sinh Frontend Developer (React)',
    date: '28/12/2026',
    score: 91,
    status: 'Phỏng vấn',
    badge: 'bg-[#E6F2FC] text-[#1D6EC2] border-[#4A9BE3]/40',
  },
  {
    company: 'MoMo',
    role: 'Fresher Backend Engineer',
    date: '24/12/2026',
    score: 84,
    status: 'Chờ sàng lọc',
    badge: 'bg-[#FFF8EB] text-[#B4690E] border-[#F5A623]/40',
  },
  {
    company: 'VNG Corporation',
    role: 'Thực tập sinh Data Analyst',
    date: '19/12/2026',
    score: 88,
    status: 'Trúng tuyển',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
];

function readSessionUser(): SessionUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

function loadLocalProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<StudentProfile>;
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      skills: Array.isArray(parsed.skills) ? parsed.skills : DEFAULT_PROFILE.skills,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function ProfileView() {
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(readSessionUser);
  const [profile, setProfile] = useState<StudentProfile>(loadLocalProfile);
  const [newSkill, setNewSkill] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'warn'; text: string } | null>(null);

  useEffect(() => {
    const syncSession = () => setSessionUser(readSessionUser());
    window.addEventListener('buddycv-auth-change', syncSession);
    return () => window.removeEventListener('buddycv-auth-change', syncSession);
  }, []);

  useEffect(() => {
    const targetEmail = sessionUser?.email || loadLocalProfile().email;
    if (!targetEmail) return;
    let cancelled = false;

    fetch(`${API_BASE}/api/profiles/${encodeURIComponent(targetEmail)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data?.profile) {
          setProfile({
            ...DEFAULT_PROFILE,
            ...data.profile,
            skills: Array.isArray(data.profile.skills)
              ? data.profile.skills
              : DEFAULT_PROFILE.skills,
          });
        } else if (sessionUser) {
          setProfile((prev) => ({
            ...prev,
            fullName: sessionUser.fullName,
            email: sessionUser.email,
          }));
        }
      })
      .catch(() => {
        // Giữ dữ liệu local nếu chưa bật Backend Python
      });

    return () => {
      cancelled = true;
    };
  }, [sessionUser]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const completion = useMemo(() => {
    const checks = [
      profile.fullName.trim().length > 0,
      profile.email.trim().length > 0,
      profile.school.trim().length > 0,
      profile.major.trim().length > 0,
      profile.gpa.trim().length > 0,
      profile.targetRole.trim().length > 0,
      profile.summary.trim().length >= 20,
      profile.projectNote.trim().length >= 15,
      profile.skills.length >= 3,
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [profile]);

  const updateField = (key: keyof Omit<StudentProfile, 'skills'>, value: string) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddSkill = () => {
    const clean = newSkill.trim();
    if (!clean) return;
    if (profile.skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setNewSkill('');
      return;
    }
    setProfile((prev) => ({ ...prev, skills: [...prev.skills, clean] }));
    setNewSkill('');
  };

  const handleRemoveSkill = (skill: string) => {
    setProfile((prev) => ({ ...prev, skills: prev.skills.filter((s) => s !== skill) }));
  };

  const handleSave = async () => {
    setSaving(true);
    setNotice(null);

    const payload: StudentProfile = {
      ...profile,
      email: (sessionUser?.email || profile.email).trim().toLowerCase(),
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }

    try {
      const res = await fetch(`${API_BASE}/api/profiles/${encodeURIComponent(payload.email)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        setNotice({
          kind: 'warn',
          text: err?.detail || 'Đã lưu trên trình duyệt nhưng Backend Python chưa chấp nhận.',
        });
        return;
      }
      setProfile(payload);
      setNotice({
        kind: 'ok',
        text: `Đã lưu & đồng bộ lên Backend Python (.data/profiles.json) cho ${payload.email}!`,
      });
    } catch {
      setNotice({
        kind: 'warn',
        text: 'Đã lưu tạm trên trình duyệt. Hãy bật python backend/main.py để đồng bộ file máy chủ.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setProfile(sessionUser ? { ...DEFAULT_PROFILE, fullName: sessionUser.fullName, email: sessionUser.email } : DEFAULT_PROFILE);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    setNotice({ kind: 'ok', text: 'Đã khôi phục dữ liệu mẫu trên biểu mẫu.' });
  };

  const initials = profile.fullName
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="space-y-6">
      {/* Banner */}
      <section className="midnight-stage rounded-3xl p-7 text-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#9EC9F2] flex items-center gap-1.5">
            <User className="h-4 w-4 text-[#F5A623]" />
            Không gian sinh viên BuddyCV
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
            Hồ sơ <span className="text-[#F5A623]">CV cá nhân</span> &amp; đồng bộ Backend
          </h1>
          <p className="text-xs font-medium text-[#D4E5F7] flex items-center gap-1.5">
            <Database className="h-3.5 w-3.5 text-[#F5A623]" />
            {sessionUser
              ? `Đang đồng bộ theo tài khoản: ${sessionUser.email}`
              : 'Chưa đăng nhập — hồ sơ sẽ lưu theo ô Email liên hệ bên dưới'}
          </p>
        </div>

        <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-3.5 min-w-[210px]">
          <p className="text-[11px] font-semibold text-[#D4E5F7] flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#F5A623]" />
            Độ hoàn thiện hồ sơ
          </p>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="font-display text-2xl font-extrabold text-[#F5A623] tabular-nums">
              {completion}%
            </span>
            <span className="text-[11px] text-[#D4E5F7]">
              {completion === 100 ? 'Sẵn sàng nộp CV' : 'Cần bổ sung thêm'}
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-[#F5A623] transition-all duration-300"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Cột trái: Form chỉnh sửa */}
        <section className="lg:col-span-2 rounded-2xl border border-[#D4E5F7] bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-[#132C52] flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#1D6EC2]" />
              Thông tin hồ sơ CV
            </h2>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4E5F7] bg-white px-3 py-2 text-xs font-semibold text-[#4B6285] hover:bg-[#F3F8FE] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Khôi phục mẫu
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#132C52] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D6EC2] transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5 text-[#F5A623]" />
                {saving ? 'Đang lưu...' : 'Lưu hồ sơ'}
              </button>
            </div>
          </div>

          {notice && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
                notice.kind === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-[#F5A623]/50 bg-[#FFF8EB] text-[#B4690E]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{notice.text}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-semibold text-[#132C52]">
              <span>Họ và tên</span>
              <input
                type="text"
                value={profile.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3.5 py-2.5 text-sm font-normal outline-none focus:border-[#1D6EC2]"
              />
            </label>

            <label className="space-y-1 text-xs font-semibold text-[#132C52]">
              <span>Email liên hệ</span>
              <input
                type="email"
                value={sessionUser?.email || profile.email}
                disabled={Boolean(sessionUser)}
                onChange={(e) => updateField('email', e.target.value)}
                className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3.5 py-2.5 text-sm font-normal outline-none focus:border-[#1D6EC2] disabled:opacity-70"
              />
            </label>

            <label className="space-y-1 text-xs font-semibold text-[#132C52]">
              <span>Trường đại học / cao đẳng</span>
              <input
                type="text"
                value={profile.school}
                onChange={(e) => updateField('school', e.target.value)}
                className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3.5 py-2.5 text-sm font-normal outline-none focus:border-[#1D6EC2]"
              />
            </label>

            <label className="space-y-1 text-xs font-semibold text-[#132C52]">
              <span>Chuyên ngành</span>
              <input
                type="text"
                value={profile.major}
                onChange={(e) => updateField('major', e.target.value)}
                className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3.5 py-2.5 text-sm font-normal outline-none focus:border-[#1D6EC2]"
              />
            </label>

            <label className="space-y-1 text-xs font-semibold text-[#132C52]">
              <span>Năm học</span>
              <select
                value={profile.year}
                onChange={(e) => updateField('year', e.target.value)}
                className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3.5 py-2.5 text-sm font-normal outline-none focus:border-[#1D6EC2]"
              >
                <option value="Năm 2">Năm 2</option>
                <option value="Năm 3">Năm 3</option>
                <option value="Năm 4">Năm 4</option>
                <option value="Đã tốt nghiệp">Đã tốt nghiệp</option>
              </select>
            </label>

            <label className="space-y-1 text-xs font-semibold text-[#132C52]">
              <span>GPA (thang 4.0)</span>
              <input
                type="text"
                value={profile.gpa}
                onChange={(e) => updateField('gpa', e.target.value)}
                className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3.5 py-2.5 text-sm font-normal outline-none focus:border-[#1D6EC2]"
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs font-semibold text-[#132C52]">
            <span>Vị trí mong muốn</span>
            <input
              type="text"
              value={profile.targetRole}
              onChange={(e) => updateField('targetRole', e.target.value)}
              className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3.5 py-2.5 text-sm font-normal outline-none focus:border-[#1D6EC2]"
            />
          </label>

          <label className="block space-y-1 text-xs font-semibold text-[#132C52]">
            <span>Giới thiệu bản thân</span>
            <textarea
              rows={3}
              value={profile.summary}
              onChange={(e) => updateField('summary', e.target.value)}
              className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3.5 py-2.5 text-sm font-normal outline-none focus:border-[#1D6EC2]"
            />
          </label>

          <label className="block space-y-1 text-xs font-semibold text-[#132C52]">
            <span>Đồ án / Dự án nổi bật</span>
            <textarea
              rows={2}
              value={profile.projectNote}
              onChange={(e) => updateField('projectNote', e.target.value)}
              className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3.5 py-2.5 text-sm font-normal outline-none focus:border-[#1D6EC2]"
            />
          </label>

          {/* Kỹ năng */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-[#132C52]">Kỹ năng chuyên môn</p>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4E5F7] bg-[#E6F2FC] px-3 py-1.5 text-xs font-semibold text-[#132C52]"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    aria-label={`Xóa kỹ năng ${skill}`}
                    className="text-[#4B6285] hover:text-rose-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex max-w-sm gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Thêm kỹ năng (VD: Docker, Git)..."
                className="flex-1 rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3 py-2 text-xs outline-none focus:border-[#1D6EC2]"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="inline-flex items-center gap-1 rounded-xl bg-[#F5A623] px-3.5 py-2 text-xs font-bold text-[#132C52] hover:bg-[#FFB938] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm
              </button>
            </div>
          </div>
        </section>

        {/* Cột phải */}
        <aside className="space-y-6">
          <section className="rounded-2xl border border-[#D4E5F7] bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#132C52] font-display text-xl font-extrabold text-[#F5A623] shrink-0">
                {initials || 'SV'}
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-lg font-bold text-[#132C52] truncate">
                  {profile.fullName || 'Chưa nhập tên'}
                </h3>
                <p className="text-xs font-semibold text-[#1D6EC2] truncate">
                  {profile.targetRole}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-[#4B6285] border-t border-[#E6F2FC] pt-3">
              <p className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#1D6EC2] shrink-0" />
                <span>
                  {profile.school} · {profile.year}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#1D6EC2] shrink-0" />
                <span className="truncate">{sessionUser?.email || profile.email}</span>
              </p>
              <p className="flex items-center gap-2">
                <Award className="h-4 w-4 text-[#F5A623] shrink-0" />
                <span>
                  GPA: <strong className="text-[#132C52] tabular-nums">{profile.gpa}</strong> / 4.0
                </span>
              </p>
            </div>

            <p className="text-xs text-[#4B6285] leading-relaxed border-t border-[#E6F2FC] pt-3">
              {profile.summary}
            </p>
          </section>

          <section className="rounded-2xl border border-[#D4E5F7] bg-white p-5 shadow-sm space-y-3">
            <h3 className="font-display text-base font-bold text-[#132C52]">
              Hồ sơ đã ứng tuyển
            </h3>
            <div className="space-y-2.5">
              {APPLIED_HISTORY.map((item) => (
                <div
                  key={`${item.company}-${item.role}`}
                  className="rounded-xl border border-[#E6F2FC] bg-[#F8FBFF] p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#132C52]">{item.company}</p>
                    <span
                      className={`inline-flex rounded-lg border px-2 py-0.5 text-[10px] font-semibold ${item.badge}`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#4B6285]">{item.role}</p>
                  <div className="flex items-center justify-between text-[11px] text-[#7E96B8]">
                    <span>Nộp ngày {item.date}</span>
                    <span className="font-bold text-[#1D6EC2] tabular-nums">
                      AI {item.score}/100
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}