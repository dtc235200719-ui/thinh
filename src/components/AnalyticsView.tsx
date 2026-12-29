import {
  BarChart3,
  Briefcase,
  CheckCircle2,
  Clock,
  Database,
  Search,
  Sparkles,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ManageJobsView } from './ManageJobsView';

type ApplicationStatus = 'pending' | 'interview' | 'accepted' | 'rejected';

interface CandidateItem {
  id: string;
  name: string;
  email: string;
  school: string;
  jobTitle: string;
  aiScore: number;
  status: ApplicationStatus;
}

const API_BASE = 'http://127.0.0.1:8000';

const STATUS_META: Record<ApplicationStatus, { label: string; color: string; badge: string }> = {
  pending: {
    label: 'Chờ sàng lọc',
    color: '#F5A623',
    badge: 'bg-[#FFF8EB] text-[#B4690E] border-[#F5A623]/40',
  },
  interview: {
    label: 'Phỏng vấn',
    color: '#1D6EC2',
    badge: 'bg-[#E6F2FC] text-[#1D6EC2] border-[#4A9BE3]/40',
  },
  accepted: {
    label: 'Trúng tuyển',
    color: '#059669',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  rejected: {
    label: 'Từ chối',
    color: '#94A3B8',
    badge: 'bg-slate-100 text-slate-600 border-slate-200',
  },
};

export function AnalyticsView() {
  const [subTab, setSubTab] = useState<'screening' | 'jobs'>('screening');
  const [candidates, setCandidates] = useState<CandidateItem[]>([]);
  const [synced, setSynced] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ApplicationStatus>('all');
  const [syncMessage, setSyncMessage] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/api/candidates`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.candidates)) {
          setCandidates(data.candidates);
          setSynced(true);
        }
      })
      .catch(() => {
        setSynced(false);
        setSyncMessage('Chưa kết nối được Backend Python (cổng 8000).');
      });
  }, []);

  const updateStatus = async (id: string, nextStatus: ApplicationStatus) => {
    setCandidates((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item)),
    );
    try {
      const res = await fetch(`${API_BASE}/api/candidates/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setSynced(true);
        setSyncMessage('Đã lưu trạng thái ứng viên vào .data/candidates.json.');
      }
    } catch {
      setSynced(false);
      setSyncMessage('Chưa đồng bộ được về Backend Python.');
    }
  };

  const stats = useMemo(() => {
    const total = candidates.length;
    const avgScore =
      total > 0 ? Math.round(candidates.reduce((sum, c) => sum + c.aiScore, 0) / total) : 0;
    const qualified = candidates.filter((c) => c.aiScore >= 75).length;
    const interviewOrAccepted = candidates.filter(
      (c) => c.status === 'interview' || c.status === 'accepted',
    ).length;
    return {
      total,
      avgScore,
      qualifiedRate: total > 0 ? Math.round((qualified / total) * 100) : 0,
      interviewOrAccepted,
    };
  }, [candidates]);

  const roleChartData = useMemo(() => {
    const grouped = new Map<string, { count: number; totalScore: number }>();
    for (const c of candidates) {
      const curr = grouped.get(c.jobTitle) ?? { count: 0, totalScore: 0 };
      grouped.set(c.jobTitle, {
        count: curr.count + 1,
        totalScore: curr.totalScore + c.aiScore,
      });
    }
    return Array.from(grouped.entries()).map(([role, info]) => ({
      role,
      soHoSo: info.count,
      diemAI: Math.round(info.totalScore / info.count),
    }));
  }, [candidates]);

  const statusChartData = useMemo(() => {
    const statuses: ApplicationStatus[] = ['pending', 'interview', 'accepted', 'rejected'];
    return statuses
      .map((s) => ({
        name: STATUS_META[s].label,
        value: candidates.filter((c) => c.status === s).length,
        color: STATUS_META[s].color,
      }))
      .filter((entry) => entry.value > 0);
  }, [candidates]);

  const filteredCandidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return candidates
      .filter((c) => (statusFilter === 'all' ? true : c.status === statusFilter))
      .filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.school.toLowerCase().includes(q) ||
          c.jobTitle.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.aiScore - a.aiScore);
  }, [candidates, query, statusFilter]);

  return (
    <div className="space-y-6">
      <section className="midnight-stage rounded-3xl p-7 text-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#9EC9F2] flex items-center gap-1.5">
            <BarChart3 className="h-4 w-4 text-[#F5A623]" />
            Không gian nhà tuyển dụng (HR)
          </p>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold">
            Thống kê &amp; <span className="text-[#F5A623]">quản lý tuyển dụng</span>
          </h1>
          <p className="mt-1.5 text-xs text-[#D4E5F7] flex items-center gap-1.5">
            <Database className="h-3.5 w-3.5 text-[#F5A623]" />
            {synced
              ? 'Đang đồng bộ trực tiếp với Backend Python (.data/candidates.json & .data/jobs.json)'
              : 'Hãy bật python backend/main.py ở cổng 8000 để đồng bộ dữ liệu'}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-white/15 bg-white/10 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setSubTab('screening')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 cursor-pointer ${
              subTab === 'screening' ? 'bg-[#F5A623] text-[#132C52]' : 'text-white'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Sàng lọc &amp; Biểu đồ
          </button>
          <button
            type="button"
            onClick={() => setSubTab('jobs')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 cursor-pointer ${
              subTab === 'jobs' ? 'bg-[#F5A623] text-[#132C52]' : 'text-white'
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            Đăng tin tuyển dụng
          </button>
        </div>
      </section>

      {subTab === 'jobs' ? (
        <ManageJobsView />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#D4E5F7] bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold text-[#4B6285] flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[#1D6EC2]" />
                Tổng hồ sơ nhận được
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold text-[#132C52] tabular-nums">
                {stats.total}
              </p>
            </div>

            <div className="rounded-2xl border border-[#D4E5F7] bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold text-[#4B6285] flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[#F5A623]" />
                Điểm AI trung bình
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold text-[#1D6EC2] tabular-nums">
                {stats.avgScore}
                <span className="text-sm font-semibold text-[#7E96B8]"> / 100</span>
              </p>
            </div>

            <div className="rounded-2xl bg-[#132C52] p-5 text-white shadow-sm">
              <p className="text-xs font-semibold text-[#9EC9F2] flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-[#F5A623]" />
                Tỷ lệ đạt ngưỡng (&ge; 75đ)
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold text-[#F5A623] tabular-nums">
                {stats.qualifiedRate}%
              </p>
            </div>

            <div className="rounded-2xl border border-[#D4E5F7] bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold text-[#4B6285] flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-emerald-600" />
                Phỏng vấn &amp; trúng tuyển
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold text-emerald-600 tabular-nums">
                {stats.interviewOrAccepted}
              </p>
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#D4E5F7] bg-white p-6 shadow-sm">
              <h2 className="font-display text-lg font-bold text-[#132C52]">
                Điểm AI trung bình theo vị trí
              </h2>
              <p className="text-xs text-[#4B6285] mt-0.5 mb-4">
                So sánh chất lượng CV giữa các nhóm việc làm đang mở.
              </p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={roleChartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E6F2FC" />
                    <XAxis dataKey="role" tick={{ fontSize: 12, fill: '#4B6285' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#4B6285' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #D4E5F7',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="diemAI" name="Điểm AI TB" fill="#1D6EC2" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="soHoSo" name="Số hồ sơ" fill="#F5A623" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-[#D4E5F7] bg-white p-6 shadow-sm">
              <h2 className="font-display text-lg font-bold text-[#132C52]">
                Tỷ lệ trạng thái hồ sơ
              </h2>
              <p className="text-xs text-[#4B6285] mt-0.5 mb-4">
                Thay đổi ngay khi bạn duyệt hoặc từ chối ứng viên ở bảng dưới.
              </p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {statusChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #D4E5F7',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#D4E5F7] bg-white p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#132C52]">
                  Bảng sàng lọc ứng viên
                </h2>
                <p className="text-xs text-[#4B6285]">
                  Bấm duyệt rồi nhấn F5 — trạng thái vẫn được lưu trên Backend Python.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3 py-1.5">
                  <Search className="h-3.5 w-3.5 text-[#4B6285]" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Tìm tên, trường, vị trí..."
                    className="w-44 bg-transparent text-xs outline-none text-[#132C52]"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'all' | ApplicationStatus)}
                  className="rounded-xl border border-[#D4E5F7] bg-white px-3 py-1.5 text-xs font-semibold text-[#132C52] outline-none"
                >
                  <option value="all">Tất cả trạng thái</option>
                  <option value="pending">Chờ sàng lọc</option>
                  <option value="interview">Phỏng vấn</option>
                  <option value="accepted">Trúng tuyển</option>
                  <option value="rejected">Từ chối</option>
                </select>
              </div>
            </div>

            {syncMessage && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
                {syncMessage}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E6F2FC] text-[#4B6285]">
                    <th className="py-3 pr-3 font-semibold">Ứng viên</th>
                    <th className="py-3 px-3 font-semibold">Vị trí</th>
                    <th className="py-3 px-3 font-semibold">Điểm AI</th>
                    <th className="py-3 px-3 font-semibold">Trạng thái</th>
                    <th className="py-3 pl-3 font-semibold text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6F2FC]">
                  {filteredCandidates.map((cand) => {
                    const meta = STATUS_META[cand.status];
                    return (
                      <tr key={cand.id} className="hover:bg-[#F8FBFF] transition-colors">
                        <td className="py-3 pr-3">
                          <p className="font-bold text-[#132C52]">{cand.name}</p>
                          <p className="text-[11px] text-[#4B6285]">{cand.school}</p>
                        </td>
                        <td className="py-3 px-3 font-medium text-[#132C52]">{cand.jobTitle}</td>
                        <td className="py-3 px-3">
                          <span className="font-display font-extrabold text-[#1D6EC2] tabular-nums">
                            {cand.aiScore}
                          </span>
                          <span className="text-[#7E96B8]">/100</span>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${meta.badge}`}
                          >
                            {meta.label}
                          </span>
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => updateStatus(cand.id, 'interview')}
                              className="rounded-lg border border-[#D4E5F7] bg-white px-2.5 py-1 font-semibold text-[#1D6EC2] hover:bg-[#E6F2FC] cursor-pointer"
                            >
                              Phỏng vấn
                            </button>
                            <button
                              type="button"
                              onClick={() => updateStatus(cand.id, 'accepted')}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Nhận
                            </button>
                            <button
                              type="button"
                              onClick={() => updateStatus(cand.id, 'rejected')}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                              <XCircle className="h-3 w-3" />
                              Loại
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredCandidates.length === 0 && (
                <p className="py-8 text-center text-xs text-[#4B6285]">
                  Không có ứng viên nào khớp bộ lọc hiện tại.
                </p>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}