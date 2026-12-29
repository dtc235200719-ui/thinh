import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  Globe,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Search,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { CompanyMapCard, type CompanyOffice, buildGoogleMapsDirectionsUrl } from './CompanyMapCard';

interface CompanyProfile {
  id: string;
  name: string;
  logoCode: string;
  logoBg: string;
  tagline: string;
  field: string;
  companySize: string;
  foundedYear: number;
  headquarters: string;
  website: string;
  email: string;
  phone: string;
  workingHours: string;
  about: string;
  cultureHighlights: string[];
  benefits: string[];
  hiringProcess: { step: string; description: string }[];
  offices: CompanyOffice[];
}

const COMPANIES: CompanyProfile[] = [
  {
    id: 'comp-fpt',
    name: 'FPT Software',
    logoCode: 'FS',
    logoBg: '#EA580C',
    tagline: 'Trung tâm phát triển phần mềm toàn cầu và đào tạo kỹ sư trẻ hàng đầu Việt Nam.',
    field: 'Công nghệ phần mềm',
    companySize: '30.000+ nhân sự',
    foundedYear: 1999,
    headquarters: 'Hà Nội',
    website: 'https://career.fptsoftware.com',
    email: 'recruitment@fptsoftware.vn',
    phone: '024 3768 9048',
    workingHours: 'Thứ 2 – Thứ 6 · 08:30 – 17:30 (Hybrid)',
    about:
      'FPT Software cung cấp dịch vụ công nghệ thông tin và chuyển đổi số hàng đầu khu vực, hợp tác cùng hơn 1.000 khách hàng doanh nghiệp tại Nhật Bản, Mỹ, châu Âu và Đông Nam Á.',
    cultureHighlights: [
      'Lộ trình đào tạo 3 tháng thực chiến có mentor 1-1 đồng hành.',
      'Môi trường làm việc đa quốc gia, cơ hội onsite quốc tế.',
      'Tech-talk và hackathon nội bộ định kỳ hàng quý.',
    ],
    benefits: [
      'Trợ cấp thực tập 6 – 8 triệu/tháng cùng hỗ trợ ăn trưa, xe đưa đón.',
      'Xét lên nhân viên chính thức ngay khi kết thúc kỳ thực tập.',
      'Tài trợ khóa học Udemy, Coursera và thi chứng chỉ Cloud.',
    ],
    hiringProcess: [
      { step: '01. Nộp CV & Chấm AI', description: 'Nhận ngay phản hồi mức độ phù hợp kỹ năng.' },
      { step: '02. Bài kiểm tra nhanh', description: 'Đánh giá tư duy thuật toán trong 45 phút.' },
      { step: '03. Phỏng vấn chuyên môn', description: 'Trao đổi cùng Tech Lead và HR về đồ án.' },
      { step: '04. Nhận thư mời', description: 'Thông báo kết quả trong vòng 3 ngày làm việc.' },
    ],
    offices: [
      {
        city: 'Hà Nội',
        label: 'Trụ sở chính (F-Ville)',
        address: 'Khu Công nghệ cao Hòa Lạc, Km29 Đại lộ Thăng Long, Hà Nội',
      },
      {
        city: 'TP. Hồ Chí Minh',
        label: 'F-Town Campus',
        address: 'Lô T2, Đường D1, Khu Công nghệ cao TP. Thủ Đức, TP.HCM',
      },
      {
        city: 'Đà Nẵng',
        label: 'FPT Complex',
        address: 'Đường Nam Kỳ Khởi Nghĩa, Quận Ngũ Hành Sơn, Đà Nẵng',
      },
    ],
  },
  {
    id: 'comp-momo',
    name: 'MoMo',
    logoCode: 'MM',
    logoBg: '#A21CAF',
    tagline: 'Nền tảng siêu ứng dụng tài chính số phục vụ hơn 30 triệu người dùng Việt.',
    field: 'Tài chính công nghệ',
    companySize: '2.000+ nhân sự',
    foundedYear: 2007,
    headquarters: 'TP. Hồ Chí Minh',
    website: 'https://momo.careers',
    email: 'talent@momo.vn',
    phone: '028 7305 8899',
    workingHours: 'Thứ 2 – Thứ 6 · 09:00 – 18:00',
    about:
      'MoMo tiên phong xây dựng hệ sinh thái thanh toán và dịch vụ tài chính tiện lợi, an toàn cho người dân và doanh nghiệp nhỏ tại Việt Nam.',
    cultureHighlights: [
      'Thực tập sinh được đóng góp mã nguồn vào tính năng thật.',
      'Văn hóa minh bạch, đánh giá dựa trên tác động sản phẩm.',
      'Chia sẻ kiến thức qua MoMo Engineering Blog & Meetup.',
    ],
    benefits: [
      'Thu nhập Fresher 12 – 16 triệu/tháng và thưởng quý.',
      'Bảo hiểm sức khỏe nâng cao và thiết bị làm việc hiện đại.',
      'Quỹ học tập cá nhân và tài trợ hội thảo công nghệ.',
    ],
    hiringProcess: [
      { step: '01. Nộp hồ sơ', description: 'Gửi CV để đánh giá kỹ năng Backend/Data.' },
      { step: '02. Trao đổi HR', description: 'Cuộc gọi 15 phút tìm hiểu định hướng.' },
      { step: '03. Phỏng vấn kỹ thuật', description: 'Trao đổi về SQL, API và đồ án thực tế.' },
      { step: '04. Offer & Onboarding', description: 'Nhận thư mời và ghép cặp mentor hướng dẫn.' },
    ],
    offices: [
      {
        city: 'TP. Hồ Chí Minh',
        label: 'Trụ sở chính',
        address: 'Phú Mỹ Hưng Tower, 08 Hoàng Văn Thái, Quận 7, TP.HCM',
      },
      {
        city: 'Hà Nội',
        label: 'Văn phòng miền Bắc',
        address: 'Tầng 12, Peakview, 36 Hoàng Cầu, Đống Đa, Hà Nội',
      },
    ],
  },
  {
    id: 'comp-vng',
    name: 'VNG Corporation',
    logoCode: 'VG',
    logoBg: '#0284C7',
    tagline: 'Hệ sinh thái Internet, Game, Zalo, Cloud và AI hàng đầu Đông Nam Á.',
    field: 'Internet & Game',
    companySize: '4.000+ nhân sự',
    foundedYear: 2004,
    headquarters: 'TP. Hồ Chí Minh',
    website: 'https://career.vng.com.vn',
    email: 'careers@vng.com.vn',
    phone: '028 3962 3888',
    workingHours: 'Thứ 2 – Thứ 6 · 08:30 – 18:00 (Hybrid)',
    about:
      'VNG phát triển các sản phẩm công nghệ gắn bó với đời sống hàng ngày của hàng chục triệu người dùng từ trò chơi trực tuyến, nhắn tin đến Cloud và AI.',
    cultureHighlights: [
      'Tinh thần đón nhận thách thức và khuyến khích ý tưởng mới.',
      'Khuôn viên tích hợp phòng gym, cà phê, thư viện và sân thể thao.',
      'Nhiều câu lạc bộ chạy bộ, cầu lông, board game.',
    ],
    benefits: [
      'Trợ cấp thực tập 7 – 10 triệu/tháng và xe đưa đón nội thành.',
      'Sử dụng miễn phí tiện ích Campus và khám sức khỏe định kỳ.',
      'Tiếp xúc kho dữ liệu lớn hàng triệu bản ghi thực tế.',
    ],
    hiringProcess: [
      { step: '01. Sàng lọc CV', description: 'Đánh giá GPA, SQL/Python và dự án dữ liệu.' },
      { step: '02. Case Study nhỏ', description: 'Phân tích dữ liệu và trình bày ngắn gọn.' },
      { step: '03. Phỏng vấn sản phẩm', description: 'Trao đổi tư duy kinh doanh và đo lường tính năng.' },
      { step: '04. Nhận kết quả', description: 'Phản hồi minh bạch kèm gợi ý phát triển.' },
    ],
    offices: [
      {
        city: 'TP. Hồ Chí Minh',
        label: 'VNG Campus',
        address: 'Z06 Đường số 13, KCX Tân Thuận, Quận 7, TP.HCM',
      },
      {
        city: 'Hà Nội',
        label: 'Văn phòng Hà Nội',
        address: 'Tầng 5, TNR, 54A Nguyễn Chí Thanh, Đống Đa, Hà Nội',
      },
    ],
  },
];

export function CompaniesView() {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewRole, setViewRole] = useState<'student' | 'hr'>('student');

  const activeCompany = COMPANIES.find((c) => c.id === selectedId) ?? null;

  const filtered = COMPANIES.filter((c) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.field.toLowerCase().includes(q) ||
      c.headquarters.toLowerCase().includes(q)
    );
  });

  if (activeCompany) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4E5F7] bg-white px-3.5 py-2 text-xs font-semibold text-[#132C52] hover:bg-[#E6F2FC] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại danh bạ công ty
          </button>

          <div className="inline-flex rounded-xl border border-[#D4E5F7] bg-white p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setViewRole('student')}
              className={`rounded-lg px-3 py-1.5 cursor-pointer ${
                viewRole === 'student' ? 'bg-[#132C52] text-white' : 'text-[#4B6285]'
              }`}
            >
              Góc nhìn Sinh viên
            </button>
            <button
              type="button"
              onClick={() => setViewRole('hr')}
              className={`rounded-lg px-3 py-1.5 cursor-pointer ${
                viewRole === 'hr' ? 'bg-[#132C52] text-white' : 'text-[#4B6285]'
              }`}
            >
              Góc nhìn HR
            </button>
          </div>
        </div>

        {viewRole === 'hr' && (
          <div className="rounded-xl border border-[#F5A623]/50 bg-[#FFF8EB] px-4 py-3 text-xs text-[#132C52]">
            Bạn đang xem hồ sơ công ty khác ở chế độ chỉ đọc của nhà tuyển dụng — nút ứng tuyển đã được ẩn.
          </div>
        )}

        {/* Ảnh bìa + Logo nổi */}
        <section className="overflow-hidden rounded-3xl border border-[#D4E5F7] bg-white shadow-sm">
          <div className="midnight-stage h-36 sm:h-44 px-6 flex items-end pb-4" />
          <div className="px-6 pb-6">
            <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <div
                  className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white font-display text-2xl font-extrabold text-white shadow-md shrink-0"
                  style={{ backgroundColor: activeCompany.logoBg }}
                >
                  {activeCompany.logoCode}
                </div>
                <div className="pb-1">
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#132C52]">
                    {activeCompany.name}
                  </h1>
                  <p className="text-xs font-semibold text-[#1D6EC2]">
                    {activeCompany.field} · Thành lập {activeCompany.foundedYear}
                  </p>
                </div>
              </div>

              {viewRole === 'student' && (
                <a
                  href={`mailto:${activeCompany.email}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5A623] px-4 py-2.5 text-xs font-bold text-[#132C52] hover:bg-[#FFB938] transition-colors"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Liên hệ tuyển dụng
                </a>
              )}
            </div>

            <p className="mt-4 text-sm text-[#4B6285] leading-relaxed">{activeCompany.tagline}</p>

            <div className="mt-4 flex flex-wrap gap-3 text-xs text-[#132C52]">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F3F8FE] px-3 py-1.5">
                <Users className="h-3.5 w-3.5 text-[#1D6EC2]" />
                {activeCompany.companySize}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F3F8FE] px-3 py-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#1D6EC2]" />
                {activeCompany.headquarters}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F3F8FE] px-3 py-1.5">
                <Clock className="h-3.5 w-3.5 text-[#1D6EC2]" />
                {activeCompany.workingHours}
              </span>
            </div>
          </div>
        </section>

        {/* Nội dung chính 2 cột */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className="rounded-2xl border border-[#D4E5F7] bg-white p-6 shadow-sm space-y-3">
              <h2 className="font-display text-xl font-bold text-[#132C52]">Giới thiệu chung</h2>
              <p className="text-sm text-[#4B6285] leading-relaxed">{activeCompany.about}</p>
            </section>

            <section className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#D4E5F7] bg-white p-5 shadow-sm space-y-3">
                <h3 className="font-display text-base font-bold text-[#132C52]">Văn hóa làm việc</h3>
                <ul className="space-y-2">
                  {activeCompany.cultureHighlights.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-[#4B6285] leading-relaxed">
                      <CheckCircle2 className="h-4 w-4 text-[#1D6EC2] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[#D4E5F7] bg-white p-5 shadow-sm space-y-3">
                <h3 className="font-display text-base font-bold text-[#132C52]">Phúc lợi thực tập</h3>
                <ul className="space-y-2">
                  {activeCompany.benefits.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-[#4B6285] leading-relaxed">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="rounded-2xl border border-[#D4E5F7] bg-white p-6 shadow-sm space-y-4">
              <h2 className="font-display text-xl font-bold text-[#132C52]">Quy trình tuyển dụng</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {activeCompany.hiringProcess.map((s) => (
                  <div key={s.step} className="rounded-xl border border-[#E6F2FC] bg-[#F8FBFF] p-4">
                    <p className="text-xs font-bold text-[#1D6EC2]">{s.step}</p>
                    <p className="mt-1 text-xs text-[#4B6285] leading-relaxed">{s.description}</p>
                  </div>
                ))}
              </div>
            </section>

            <CompanyMapCard
              companyName={activeCompany.name}
              headquarters={activeCompany.headquarters}
              offices={activeCompany.offices}
            />
          </div>

          {/* Cột phải: Thông tin liên hệ & Văn phòng */}
          <aside className="space-y-6">
            <section className="rounded-2xl border border-[#D4E5F7] bg-white p-5 shadow-sm space-y-3">
              <h3 className="font-display text-base font-bold text-[#132C52]">Thông tin liên hệ</h3>
              <div className="space-y-2.5 text-xs text-[#4B6285]">
                <a
                  href={activeCompany.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-[#1D6EC2]"
                >
                  <Globe className="h-4 w-4 text-[#1D6EC2] shrink-0" />
                  <span className="truncate">{activeCompany.website}</span>
                </a>
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#1D6EC2] shrink-0" />
                  <span>{activeCompany.email}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#1D6EC2] shrink-0" />
                  <span>{activeCompany.phone}</span>
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-[#D4E5F7] bg-white p-5 shadow-sm space-y-3">
              <h3 className="font-display text-base font-bold text-[#132C52]">Các văn phòng</h3>
              <div className="space-y-3">
                {activeCompany.offices.map((office) => (
                  <div key={office.label} className="rounded-xl border border-[#E6F2FC] bg-[#F8FBFF] p-3 space-y-1.5">
                    <p className="text-xs font-bold text-[#132C52]">
                      {office.city} · {office.label}
                    </p>
                    <p className="text-xs text-[#4B6285] leading-relaxed">{office.address}</p>
                    <a
                      href={buildGoogleMapsDirectionsUrl(`${activeCompany.name}, ${office.address}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1D6EC2] hover:underline"
                    >
                      <Navigation className="h-3 w-3" />
                      Chỉ đường trên Google Maps
                    </a>
                  </div>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="midnight-stage rounded-3xl p-7 text-white shadow-sm">
        <p className="text-xs font-semibold text-[#9EC9F2]">Danh bạ doanh nghiệp BuddyCV</p>
        <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold">
          Khám phá <span className="text-[#F5A623]">công ty &amp; bản đồ</span> văn phòng
        </h1>
        <p className="mt-1.5 text-sm text-[#D4E5F7]">
          Xem môi trường làm việc, quy trình tuyển dụng và mở chỉ đường trực tiếp đến văn phòng.
        </p>

        <div className="mt-5 flex max-w-xl items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-[#132C52]">
          <Search className="h-4 w-4 text-[#4B6285] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm tên công ty, lĩnh vực, thành phố..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-[#7E96B8]"
          />
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((company) => (
          <button
            key={company.id}
            type="button"
            onClick={() => setSelectedId(company.id)}
            className="group rounded-2xl border border-[#D4E5F7] bg-white p-5 text-left shadow-sm transition-all hover:border-[#4A9BE3] hover:shadow-md cursor-pointer flex flex-col gap-3"
          >
            <div className="flex items-start gap-3">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-xl font-display text-base font-extrabold text-white shrink-0"
                style={{ backgroundColor: company.logoBg }}
              >
                {company.logoCode}
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-[#132C52] group-hover:text-[#1D6EC2] truncate">
                  {company.name}
                </h2>
                <p className="text-xs font-medium text-[#1D6EC2] flex items-center gap-1 mt-0.5">
                  <Building2 className="h-3.5 w-3.5 shrink-0" />
                  {company.field}
                </p>
              </div>
            </div>

            <p className="text-xs text-[#4B6285] leading-relaxed line-clamp-2">{company.tagline}</p>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[#E6F2FC] pt-3 text-xs text-[#4B6285]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#1D6EC2]" />
                {company.headquarters}
              </span>
              <span className="font-bold text-[#1D6EC2]">
                {company.offices.length} văn phòng →
              </span>
            </div>
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-[#D4E5F7] bg-white p-8 text-center text-sm text-[#4B6285]">
          Không tìm thấy công ty nào khớp từ khóa “{query}”.
        </div>
      )}
    </div>
  );
}