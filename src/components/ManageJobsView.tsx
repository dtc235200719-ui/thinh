import {
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MapPin,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';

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

export function ManageJobsView() {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('Viettel Solutions');
  const [city, setCity] = useState('Hà Nội');
  const [address, setAddress] = useState('Tòa nhà Viettel, Số 1 Trần Hữu Dực, Nam Từ Liêm, Hà Nội');
  const [mode, setMode] = useState('Hybrid');
  const [level, setLevel] = useState('Thực tập sinh');
  const [salary, setSalary] = useState('7 – 10 triệu/tháng');
  const [quantity, setQuantity] = useState('3');
  const [deadline, setDeadline] = useState('2027-01-31');
  const [skillsText, setSkillsText] = useState('Python, FastAPI, SQL, REST API, Git');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [benefits, setBenefits] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/api/jobs`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.jobs)) setJobs(data.jobs);
      })
      .catch(() => {
        setError('Chưa kết nối được Backend Python (cổng 8000).');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);

    try {
      const skills = skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch(`${API_BASE}/api/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          company,
          city,
          mode,
          level,
          salary,
          skills,
          address,
          quantity: Math.max(1, Number(quantity) || 1),
          deadline,
          description,
          requirements,
          benefits,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.detail || 'Không tạo được tin tuyển dụng.');
        return;
      }

      const created = data.job as JobItem;
      setJobs((prev) => [created, ...prev]);
      setExpandedId(created.id);
      setTitle('');
      setDescription('');
      setRequirements('');
      setBenefits('');
      setNotice('Đã đăng tin tuyển dụng đầy đủ chi tiết và lưu vào .data/jobs.json!');
    } catch {
      setError('Không kết nối được Backend Python. Kiểm tra lệnh python backend/main.py.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (jobId: string) => {
    setError('');
    setNotice('');
    try {
      const res = await fetch(`${API_BASE}/api/jobs/${encodeURIComponent(jobId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        setError('Không xóa được tin tuyển dụng.');
        return;
      }
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      setNotice('Đã xóa tin tuyển dụng khỏi .data/jobs.json.');
    } catch {
      setError('Không kết nối được Backend Python.');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Form đăng tin đầy đủ */}
      <form
        onSubmit={handleCreate}
        className="lg:col-span-2 rounded-2xl border border-[#D4E5F7] bg-white p-6 shadow-sm space-y-3.5 h-fit"
      >
        <h2 className="font-display text-lg font-bold text-[#132C52] flex items-center gap-2">
          <Plus className="h-5 w-5 text-[#F5A623]" />
          Đăng tin tuyển dụng mới
        </h2>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}
        {notice && (
          <div className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        <label className="block space-y-1 text-xs font-semibold text-[#132C52]">
          <span>Tên vị trí tuyển dụng</span>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="vd: Thực tập sinh Backend Python (FastAPI)"
            className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3.5 py-2 text-sm font-normal outline-none focus:border-[#1D6EC2]"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs font-semibold text-[#132C52]">
            <span>Công ty</span>
            <input
              type="text"
              required
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3 py-2 text-sm font-normal outline-none focus:border-[#1D6EC2]"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-[#132C52]">
            <span>Thành phố</span>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3 py-2 text-sm font-normal outline-none focus:border-[#1D6EC2]"
            />
          </label>
        </div>

        <label className="block space-y-1 text-xs font-semibold text-[#132C52]">
          <span>Địa chỉ làm việc cụ thể</span>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Số nhà, đường, quận/huyện..."
            className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3.5 py-2 text-xs font-normal outline-none focus:border-[#1D6EC2]"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs font-semibold text-[#132C52]">
            <span>Hình thức</span>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3 py-2 text-xs font-normal outline-none focus:border-[#1D6EC2]"
            >
              <option value="Hybrid">Hybrid</option>
              <option value="Onsite">Onsite</option>
              <option value="Remote">Remote</option>
            </select>
          </label>
          <label className="space-y-1 text-xs font-semibold text-[#132C52]">
            <span>Cấp bậc</span>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3 py-2 text-xs font-normal outline-none focus:border-[#1D6EC2]"
            >
              <option value="Thực tập sinh">Thực tập sinh</option>
              <option value="Fresher">Fresher</option>
              <option value="Nhân viên chính thức">Nhân viên chính thức</option>
            </select>
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-xs font-semibold text-[#132C52] sm:col-span-1">
            <span>Số lượng</span>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3 py-2 text-xs font-normal outline-none focus:border-[#1D6EC2]"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-[#132C52] sm:col-span-2">
            <span>Hạn nộp hồ sơ</span>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3 py-2 text-xs font-normal outline-none focus:border-[#1D6EC2]"
            />
          </label>
        </div>

        <label className="block space-y-1 text-xs font-semibold text-[#132C52]">
          <span>Mức lương / trợ cấp</span>
          <input
            type="text"
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
            className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3.5 py-2 text-xs font-normal outline-none focus:border-[#1D6EC2]"
          />
        </label>

        <label className="block space-y-1 text-xs font-semibold text-[#132C52]">
          <span>Kỹ năng (ngăn cách bằng dấu phẩy)</span>
          <input
            type="text"
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3.5 py-2 text-xs font-normal outline-none focus:border-[#1D6EC2]"
          />
        </label>

        <label className="block space-y-1 text-xs font-semibold text-[#132C52]">
          <span>Mô tả công việc</span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ghi các đầu việc chính (mỗi dòng 1 ý)..."
            className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3.5 py-2 text-xs font-normal outline-none focus:border-[#1D6EC2]"
          />
        </label>

        <label className="block space-y-1 text-xs font-semibold text-[#132C52]">
          <span>Yêu cầu ứng viên</span>
          <textarea
            rows={3}
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder="Sinh viên năm mấy, kỹ năng cần có, thái độ..."
            className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3.5 py-2 text-xs font-normal outline-none focus:border-[#1D6EC2]"
          />
        </label>

        <label className="block space-y-1 text-xs font-semibold text-[#132C52]">
          <span>Quyền lợi &amp; đãi ngộ</span>
          <textarea
            rows={2}
            value={benefits}
            onChange={(e) => setBenefits(e.target.value)}
            placeholder="Trợ cấp, mentor, cơ hội lên chính thức..."
            className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3.5 py-2 text-xs font-normal outline-none focus:border-[#1D6EC2]"
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-[#132C52] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1D6EC2] transition-colors disabled:opacity-60 cursor-pointer"
        >
          {saving ? 'Đang đăng tin...' : 'Đăng tin ngay'}
        </button>
      </form>

      {/* Danh sách tin đã lưu */}
      <section className="lg:col-span-3 rounded-2xl border border-[#D4E5F7] bg-white p-6 shadow-sm space-y-4">
        <h2 className="font-display text-lg font-bold text-[#132C52] flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-[#1D6EC2]" />
          Tin tuyển dụng đang lưu ({jobs.length})
        </h2>

        {loading ? (
          <p className="py-8 text-center text-xs text-[#4B6285]">Đang tải từ Backend Python...</p>
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => {
              const isOpen = expandedId === job.id;
              const hasDetail = Boolean(
                job.address || job.description || job.requirements || job.benefits,
              );

              return (
                <div
                  key={job.id}
                  className="rounded-xl border border-[#E6F2FC] bg-[#F8FBFF] p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <p className="text-xs font-bold text-[#1D6EC2]">{job.company}</p>
                      <h3 className="font-display text-base font-bold text-[#132C52]">
                        {job.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#4B6285]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-[#1D6EC2]" />
                          {job.city} · {job.mode}
                        </span>
                        <span>{job.level}</span>
                        <span className="font-bold text-emerald-700">{job.salary}</span>
                        {job.quantity && (
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3 w-3 text-[#1D6EC2]" />
                            {job.quantity} ứng viên
                          </span>
                        )}
                        {job.deadline && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-[#F5A623]" />
                            Hạn: {job.deadline}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {job.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-lg border border-[#D4E5F7] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#132C52]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(job.id)}
                      aria-label="Xóa tin tuyển dụng"
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Xóa
                    </button>
                  </div>

                  {hasDetail && (
                    <div className="border-t border-[#E6F2FC] pt-2">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : job.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1D6EC2] hover:underline cursor-pointer"
                      >
                        {isOpen ? (
                          <>
                            <ChevronUp className="h-3.5 w-3.5" />
                            Thu gọn chi tiết
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3.5 w-3.5" />
                            Xem mô tả, yêu cầu &amp; quyền lợi
                          </>
                        )}
                      </button>

                      {isOpen && (
                        <div className="mt-2.5 space-y-2 text-xs text-[#4B6285] leading-relaxed">
                          {job.address && (
                            <p>
                              <strong className="text-[#132C52]">Địa chỉ:</strong> {job.address}
                            </p>
                          )}
                          {job.description && (
                            <div>
                              <p className="font-bold text-[#132C52]">Mô tả công việc</p>
                              <p className="whitespace-pre-line">{job.description}</p>
                            </div>
                          )}
                          {job.requirements && (
                            <div>
                              <p className="font-bold text-[#132C52]">Yêu cầu ứng viên</p>
                              <p className="whitespace-pre-line">{job.requirements}</p>
                            </div>
                          )}
                          {job.benefits && (
                            <div>
                              <p className="font-bold text-[#132C52]">Quyền lợi</p>
                              <p className="whitespace-pre-line">{job.benefits}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {jobs.length === 0 && (
              <p className="py-8 text-center text-xs text-[#4B6285]">
                Chưa có tin tuyển dụng nào — hãy đăng tin mới ở cột bên trái.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}