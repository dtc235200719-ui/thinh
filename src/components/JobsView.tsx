import {
  Briefcase,
  Calendar,
  CheckCircle2,
  MapPin,
  Navigation,
  Search,
  Send,
  Users,
  X,
} from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { buildGoogleMapsDirectionsUrl } from './CompanyMapCard';

interface JobItem {
  id: string;
  title: string;
  company: string;
  city: string;
  mode: string;
  level: string;
  salary: string;
  skills: string[];
  address?: string;
  quantity?: number;
  deadline?: string;
  description?: string;
  requirements?: string;
  benefits?: string;
}

const API_BASE = 'http://127.0.0.1:8000';
const SESSION_KEY = 'buddycv_session_user_v1';
const PROFILE_KEY = 'buddycv_student_profile_v1';

const FALLBACK_JOBS: JobItem[] = [
  {
    id: 'job-fpt-fe',
    title: 'Thực tập sinh Frontend Developer (React)',
    company: 'FPT Software',
    city: 'Hà Nội',
    mode: 'Hybrid',
    level: 'Thực tập sinh',
    salary: '6 – 8 triệu/tháng',
    skills: ['React', 'TypeScript', 'Tailwind CSS'],
    address: 'Khu Công nghệ cao Hòa Lạc, Km29 Đại lộ Thăng Long, Hà Nội',
  },
];

function computeQuickMatchScore(cvText: string, skills: string[]): number {
  const lower = cvText.toLowerCase();
  if (skills.length === 0) return 75;
  const matched = skills.filter((s) => lower.includes(s.toLowerCase())).length;
  const base = 60 + Math.round((matched / skills.length) * 35);
  return Math.min(98, Math.max(55, base));
}

export function JobsView() {
  const [jobs, setJobs] = useState<JobItem[]>(FALLBACK_JOBS);
  const [activeId, setActiveId] = useState<string>(FALLBACK_JOBS[0].id);
  const [query, setQuery] = useState('');
  const [synced, setSynced] = useState(false);

  const [applyOpen, setApplyOpen] = useState(false);
  const [applyName, setApplyName] = useState('');
  const [applyEmail, setApplyEmail] = useState('');
  const [applySchool, setApplySchool] = useState('ĐH CNTT & Truyền thông Thái Nguyên');
  const [applyCvNote, setApplyCvNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [applySuccess, setApplySuccess] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/api/jobs`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.jobs) && data.jobs.length > 0) {
          setJobs(data.jobs);
          setActiveId(data.jobs[0].id);
          setSynced(true);
        }
      })
      .catch(() => {
        setSynced(false);
      });
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q) ||
        j.city.toLowerCase().includes(q) ||
        j.skills.some((s) => s.toLowerCase().includes(q)),
    );
  }, [jobs, query]);

  const activeJob = filtered.find((j) => j.id === activeId) ?? filtered[0] ?? null;

  const stats = useMemo(() => {
    const interns = jobs.filter((j) => j.level.toLowerCase().includes('thực tập')).length;
    const companies = new Set(jobs.map((j) => j.company)).size;
    return {
      total: jobs.length,
      interns,
      fullTimeOrFresher: jobs.length - interns,
      companies,
    };
  }, [jobs]);

  const openApplyModal = () => {
    setApplyError('');
    setApplySuccess('');
    try {
      const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
      const profile = JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');
      setApplyName(session?.fullName || profile?.fullName || '');
      setApplyEmail(session?.email || profile?.email || '');
      setApplySchool(profile?.school || 'ĐH CNTT & Truyền thông Thái Nguyên');
      const skillsLine = Array.isArray(profile?.skills) ? profile.skills.join(', ') : '';
      setApplyCvNote(
        skillsLine
          ? `Kỹ năng: ${skillsLine}\n${profile?.summary || ''}`.trim()
          : '',
      );
    } catch {
      // ignore storage parse error
    }
    setApplyOpen(true);
  };

  const handleSubmitApplication = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeJob) return;
    setApplyError('');
    setSubmitting(true);

    try {
      const aiScore = computeQuickMatchScore(applyCvNote, activeJob.skills);
      const res = await fetch(`${API_BASE}/api/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: applyName,
          email: applyEmail,
          school: applySchool,
          jobTitle: activeJob.title,
          aiScore,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setApplyError(data?.detail || 'Không nộp được hồ sơ.');
        return;
      }
      setApplyOpen(false);
      setApplySuccess(
        `Đã nộp CV vào ${activeJob.company} (điểm phù hợp sơ bộ ${aiScore}/100)! Mở tab Thống kê để thấy hồ sơ vừa gửi.`,
      );
    } catch {
      setApplyError('Chưa kết nối được Backend Python (cổng 8000).');
    } finally {
      setSubmitting(false);
    }
  };

  const mapsDestination = activeJob
    ? activeJob.address
      ? `${activeJob.company}, ${activeJob.address}`
      : `${activeJob.company}, ${activeJob.city}`
    : '';

  return (
    <div className="space-y-6">
      <section className="midnight-stage rounded-3xl p-7 sm:p-9 text-white shadow-sm">
        <p className="text-xs font-semibold text-[#9EC9F2]">
          {synced
            ? 'Đang tải trực tiếp từ Backend Python (.data/jobs.json)'
            : 'Hệ thống quản lý tuyển dụng & tìm kiếm việc làm sinh viên'}
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold leading-tight">
          Tìm việc làm tích hợp <span className="text-[#F5A623]">AI chấm điểm, sàng lọc CV</span>
        </h1>

        <div className="mt-6 flex max-w-2xl items-center gap-2 rounded-2xl bg-white p-2 text-[#132C52]">
          <div className="flex flex-1 items-center gap-2 px-3">
            <Search className="h-4 w-4 text-[#7E96B8] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm vị trí, công ty, kỹ năng (React, SQL, Python)..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-[#7E96B8]"
            />
          </div>
          <button
            type="button"
            className="rounded-xl bg-[#1D6EC2] px-5 py-2.5 text-xs font-bold text-white whitespace-nowrap"
          >
            Tìm việc
          </button>
        </div>
      </section>

      {applySuccess && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{applySuccess}</span>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#D4E5F7] bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-[#4B6285]">Tổng việc đang tuyển</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#132C52] tabular-nums">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-[#D4E5F7] bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-[#4B6285]">Thực tập sinh</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#1D6EC2] tabular-nums">
            {stats.interns}
          </p>
        </div>
        <div className="rounded-2xl bg-[#132C52] p-5 text-white shadow-sm">
          <p className="text-xs font-semibold text-[#9EC9F2]">Fresher &amp; chính thức</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#F5A623] tabular-nums">
            {stats.fullTimeOrFresher}
          </p>
        </div>
        <div className="rounded-2xl border border-[#D4E5F7] bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-[#4B6285]">Công ty đang tuyển</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-emerald-600 tabular-nums">
            {stats.companies}
          </p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-3 lg:col-span-2">
          {filtered.map((job) => {
            const isSelected = activeJob?.id === job.id;
            return (
              <button
                key={job.id}
                type="button"
                onClick={() => {
                  setActiveId(job.id);
                  setApplySuccess('');
                }}
                className={`w-full rounded-2xl border p-4 text-left transition-all cursor-pointer space-y-2 ${
                  isSelected
                    ? 'border-[#1D6EC2] bg-white shadow-md ring-1 ring-[#1D6EC2]/30'
                    : 'border-[#D4E5F7] bg-white hover:border-[#4A9BE3]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold text-[#1D6EC2]">{job.company}</p>
                  <span className="text-xs font-bold text-emerald-700 whitespace-nowrap">
                    {job.salary}
                  </span>
                </div>
                <h2 className="font-display text-base font-bold text-[#132C52]">{job.title}</h2>
                <p className="text-[11px] text-[#4B6285]">
                  {job.city} · {job.mode} · {job.level}
                </p>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-3">
          {activeJob && (
            <div className="overflow-hidden rounded-3xl border border-[#D4E5F7] bg-white shadow-sm">
              <div className="midnight-stage p-6 text-white space-y-2">
                <p className="text-xs font-semibold text-[#9EC9F2] flex items-center gap-1.5">
                  <Briefcase className="h-3.5 w-3.5 text-[#F5A623]" />
                  {activeJob.company}
                </p>
                <h2 className="font-display text-2xl font-extrabold">{activeJob.title}</h2>
                <p className="text-lg font-extrabold text-[#F5A623]">{activeJob.salary}</p>

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={openApplyModal}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5A623] px-4 py-2 text-xs font-bold text-[#132C52] hover:bg-[#FFB938] transition-colors cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Nộp CV nhanh
                  </button>
                  <a
                    href={buildGoogleMapsDirectionsUrl(mapsDestination)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20 transition-colors"
                  >
                    <Navigation className="h-3.5 w-3.5 text-[#F5A623]" />
                    Chỉ đường đến công ty
                  </a>
                </div>
              </div>

              <div className="p-6 space-y-4 text-xs text-[#4B6285] leading-relaxed">
                <div className="flex flex-wrap gap-3 text-[#132C52]">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F3F8FE] px-3 py-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#1D6EC2]" />
                    {activeJob.city} · {activeJob.mode}
                  </span>
                  {activeJob.quantity && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F3F8FE] px-3 py-1.5">
                      <Users className="h-3.5 w-3.5 text-[#1D6EC2]" />
                      Tuyển {activeJob.quantity} ứng viên
                    </span>
                  )}
                  {activeJob.deadline && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFF8EB] px-3 py-1.5 text-[#B4690E]">
                      <Calendar className="h-3.5 w-3.5" />
                      Hạn nộp: {activeJob.deadline}
                    </span>
                  )}
                </div>

                {activeJob.address && (
                  <p>
                    <strong className="text-[#132C52]">Địa chỉ làm việc:</strong>{' '}
                    {activeJob.address}
                  </p>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {activeJob.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-[#D4E5F7] bg-[#E6F2FC] px-2.5 py-1 text-[11px] font-semibold text-[#132C52]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                {activeJob.description && (
                  <div className="border-t border-[#E6F2FC] pt-3">
                    <h3 className="font-display text-sm font-bold text-[#132C52] mb-1">
                      Mô tả công việc
                    </h3>
                    <p className="whitespace-pre-line">{activeJob.description}</p>
                  </div>
                )}

                {activeJob.requirements && (
                  <div className="border-t border-[#E6F2FC] pt-3">
                    <h3 className="font-display text-sm font-bold text-[#132C52] mb-1">
                      Yêu cầu ứng viên
                    </h3>
                    <p className="whitespace-pre-line">{activeJob.requirements}</p>
                  </div>
                )}

                {activeJob.benefits && (
                  <div className="border-t border-[#E6F2FC] pt-3">
                    <h3 className="font-display text-sm font-bold text-[#132C52] mb-1">
                      Quyền lợi &amp; đãi ngộ
                    </h3>
                    <p className="whitespace-pre-line">{activeJob.benefits}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Hộp thoại Nộp CV nhanh */}
      {applyOpen && activeJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#132C52]/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSubmitApplication}
            className="w-full max-w-lg rounded-3xl border border-[#D4E5F7] bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#1D6EC2]">{activeJob.company}</p>
                <h3 className="font-display text-xl font-bold text-[#132C52]">
                  Nộp CV: {activeJob.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setApplyOpen(false)}
                aria-label="Đóng"
                className="rounded-lg p-1.5 text-[#4B6285] hover:bg-[#F3F8FE] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {applyError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {applyError}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-semibold text-[#132C52]">
                <span>Họ và tên</span>
                <input
                  type="text"
                  required
                  value={applyName}
                  onChange={(e) => setApplyName(e.target.value)}
                  className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3 py-2 text-sm font-normal outline-none focus:border-[#1D6EC2]"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-[#132C52]">
                <span>Email</span>
                <input
                  type="email"
                  required
                  value={applyEmail}
                  onChange={(e) => setApplyEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3 py-2 text-sm font-normal outline-none focus:border-[#1D6EC2]"
                />
              </label>
            </div>

            <label className="block space-y-1 text-xs font-semibold text-[#132C52]">
              <span>Trường đại học / cao đẳng</span>
              <input
                type="text"
                value={applySchool}
                onChange={(e) => setApplySchool(e.target.value)}
                className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3 py-2 text-sm font-normal outline-none focus:border-[#1D6EC2]"
              />
            </label>

            <label className="block space-y-1 text-xs font-semibold text-[#132C52]">
              <span>Tóm tắt kỹ năng / CV (để đối chiếu yêu cầu)</span>
              <textarea
                rows={4}
                required
                value={applyCvNote}
                onChange={(e) => setApplyCvNote(e.target.value)}
                placeholder={`Kỹ năng ưu tiên: ${activeJob.skills.join(', ')}`}
                className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3 py-2 text-xs font-normal outline-none focus:border-[#1D6EC2]"
              />
            </label>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setApplyOpen(false)}
                className="rounded-xl border border-[#D4E5F7] bg-white px-4 py-2 text-xs font-semibold text-[#4B6285] hover:bg-[#F3F8FE] cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#132C52] px-5 py-2 text-xs font-bold text-white hover:bg-[#1D6EC2] disabled:opacity-60 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5 text-[#F5A623]" />
                {submitting ? 'Đang gửi...' : 'Gửi hồ sơ ngay'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}