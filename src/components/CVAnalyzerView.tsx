import { AlertCircle, CheckCircle2, FileText, Sparkles, Upload, XCircle } from 'lucide-react';
import { type ChangeEvent, useState } from 'react';

interface JobOption {
  id: string;
  title: string;
  company: string;
  skills?: string[];
}

interface CVAnalyzerViewProps {
  jobs: JobOption[];
  defaultJobId?: string;
}

interface AIScoreResult {
  overallScore: number;
  summary: string;
  matchedSkills: string[];
  missingSkills: string[];
  strengths: string[];
  improvements: string[];
}

const API_BASE = 'http://127.0.0.1:8000';

const SAMPLE_CV = `Họ và tên: Vũ Thu Trang
Trường: ĐH CNTT & Truyền thông Thái Nguyên (ICTU) - Năm 4
GPA: 3.58 / 4.0
Kỹ năng: React, TypeScript, Tailwind CSS, Python, FastAPI, SQL, Git
Dự án: BuddyCV — Website tuyển dụng sinh viên Full-Stack tích hợp Recharts, Google Maps và xác thực mật khẩu scrypt.`;

export function CVAnalyzerView({ jobs, defaultJobId }: CVAnalyzerViewProps) {
  const [selectedJobId, setSelectedJobId] = useState(defaultJobId || jobs[0]?.id || '');
  const [cvText, setCvText] = useState(SAMPLE_CV);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AIScoreResult | null>(null);
  const [usedModel, setUsedModel] = useState('');

  const selectedJob = jobs.find((j) => j.id === selectedJobId) ?? jobs[0];

  const handleUploadTxt = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCvText(reader.result);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleScoreAI = async () => {
    if (!selectedJob) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch(`${API_BASE}/api/ai/score-cv`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: selectedJob.title,
          company: selectedJob.company,
          skills: selectedJob.skills || [],
          cvText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.detail || 'Không chấm điểm được CV bằng AI.');
        return;
      }
      setResult(data.result as AIScoreResult);
      setUsedModel(data.model || 'gemini');
    } catch {
      setError('Không kết nối được Backend Python (cổng 8000).');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="midnight-stage rounded-3xl p-7 text-white shadow-sm">
        <p className="text-xs font-semibold text-[#9EC9F2] flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-[#F5A623]" />
          Phân tích bằng Gemini AI qua Backend Python
        </p>
        <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold">
          Chấm điểm &amp; Phân tích <span className="text-[#F5A623]">CV sinh viên bằng AI</span>
        </h1>
        <p className="mt-1.5 text-sm text-[#D4E5F7]">
          Chọn vị trí tuyển dụng, dán nội dung CV hoặc tải file .txt để AI đánh giá chi tiết.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#D4E5F7] bg-white p-6 shadow-sm space-y-4">
          <label className="block space-y-1.5 text-xs font-semibold text-[#132C52]">
            <span>1. Chọn vị trí cần đối chiếu</span>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] px-3.5 py-2.5 text-sm font-normal outline-none focus:border-[#1D6EC2]"
            >
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} — {job.company}
                </option>
              ))}
            </select>
          </label>

          {selectedJob?.skills && selectedJob.skills.length > 0 && (
            <p className="text-xs font-medium text-[#1D6EC2]">
              Kỹ năng ưu tiên: {selectedJob.skills.join(' · ')}
            </p>
          )}

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#132C52]">
              2. Dán nội dung CV hoặc tải file .txt
            </span>
            <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4E5F7] bg-white px-3 py-1.5 text-xs font-semibold text-[#1D6EC2] hover:bg-[#E6F2FC] cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              Tải file CV
              <input type="file" accept=".txt" onChange={handleUploadTxt} className="hidden" />
            </label>
          </div>

          <textarea
            rows={9}
            value={cvText}
            onChange={(e) => setCvText(e.target.value)}
            placeholder="Dán nội dung CV sinh viên vào đây..."
            className="w-full rounded-xl border border-[#D4E5F7] bg-[#F8FBFF] p-3.5 text-xs leading-relaxed outline-none focus:border-[#1D6EC2]"
          />

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handleScoreAI}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#132C52] px-4 py-3 text-sm font-bold text-white hover:bg-[#1D6EC2] transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-[#F5A623]" />
            {loading ? 'AI đang phân tích CV...' : 'Chấm điểm CV bằng AI ngay'}
          </button>
        </section>

        <section className="rounded-2xl border border-[#D4E5F7] bg-white p-6 shadow-sm flex flex-col">
          {!result ? (
            <div className="m-auto text-center space-y-2 py-12">
              <Sparkles className="mx-auto h-10 w-10 text-[#4A9BE3]" />
              <h2 className="font-display text-lg font-bold text-[#132C52]">
                Sẵn sàng chấm điểm CV bằng AI
              </h2>
              <p className="text-xs text-[#4B6285] max-w-xs mx-auto">
                Nhấn nút <strong>Chấm điểm CV bằng AI ngay</strong> bên trái để nhận điểm số và
                nhận xét chi tiết từ Gemini.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4 border-b border-[#E6F2FC] pb-4">
                <div>
                  <p className="text-xs font-semibold text-[#1D6EC2] flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5" />
                    Kết quả phân tích ({usedModel})
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#132C52] mt-0.5">
                    {selectedJob?.title}
                  </h2>
                </div>
                <div className="rounded-2xl bg-[#132C52] px-4 py-2.5 text-center shrink-0">
                  <p className="font-display text-3xl font-extrabold text-[#F5A623] tabular-nums">
                    {result.overallScore}
                  </p>
                  <p className="text-[10px] font-semibold text-[#D4E5F7]">/ 100 điểm</p>
                </div>
              </div>

              <p className="text-xs text-[#4B6285] leading-relaxed">{result.summary}</p>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 space-y-1.5">
                  <p className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Kỹ năng đã khớp
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {result.matchedSkills.length > 0 ? (
                      result.matchedSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold text-emerald-700"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] text-emerald-700">Chưa phát hiện</span>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-[#F5A623]/40 bg-[#FFF8EB] p-3 space-y-1.5">
                  <p className="text-[11px] font-bold text-[#B4690E] flex items-center gap-1">
                    <XCircle className="h-3.5 w-3.5" />
                    Kỹ năng cần bổ sung
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {result.missingSkills.length > 0 ? (
                      result.missingSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold text-[#B4690E]"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] text-[#B4690E]">Đủ kỹ năng yêu cầu!</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#132C52]">Điểm mạnh</p>
                <ul className="space-y-1 text-xs text-[#4B6285]">
                  {result.strengths.map((item) => (
                    <li key={item} className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#132C52]">Gợi ý cải thiện</p>
                <ul className="space-y-1 text-xs text-[#4B6285]">
                  {result.improvements.map((item) => (
                    <li key={item} className="flex items-start gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-[#F5A623] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}