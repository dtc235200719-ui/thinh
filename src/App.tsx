import { Bell } from 'lucide-react';
import { useState } from 'react';
import { CVAnalyzerView } from './components/CVAnalyzerView';
import { CompaniesView } from './components/CompaniesView';
import { AnalyticsView } from './components/AnalyticsView';
import { ProfileView } from './components/ProfileView';
import { LoginView } from './components/LoginView';
import { HeaderAuthButton } from './components/HeaderAuthButton';
import { JobsView } from './components/JobsView';
type Tab = 'jobs' | 'companies' | 'analyzer' | 'analytics' | 'profile' | 'login';
const SAMPLE_JOBS = [
  {
    id: '1',
    title: 'Thực tập sinh Frontend Developer (React)',
    company: 'FPT Software',
    field: 'Công nghệ phần mềm',
    location: 'Hà Nội',
    mode: 'Hybrid',
    level: 'Thực tập sinh',
    salary: '6 – 8 triệu/tháng',
    skills: ['React', 'TypeScript', 'Tailwind CSS'],
    address: 'Khu Công nghệ cao Hòa Lạc, Km29 Đại lộ Thăng Long, Hà Nội',
    desc: 'Tham gia xây dựng giao diện web hiện đại cùng đội ngũ Mentor 1-1, cơ hội lên nhân viên chính thức sau 3 tháng.',
  },
  {
    id: '2',
    title: 'Fresher Data Analyst (SQL / Python)',
    company: 'MoMo',
    field: 'Tài chính công nghệ',
    location: 'TP. Hồ Chí Minh',
    mode: 'Tại văn phòng',
    level: 'Fresher',
    salary: '14 – 18 triệu/tháng',
    skills: ['SQL', 'Python', 'Power BI'],
    address: 'Tòa nhà Phú Mỹ Hưng Tower, Quận 7, TP. Hồ Chí Minh',
    desc: 'Phân tích hành vi người dùng và xây dựng dashboard báo cáo trực quan phục vụ hơn 30 triệu khách hàng.',
  },
  {
    id: '3',
    title: 'Junior Backend Developer (FastAPI)',
    company: 'Viettel Digital',
    field: 'Viễn thông & Fintech',
    location: 'Hà Nội',
    mode: 'Hybrid',
    level: 'Nhân viên chính thức',
    salary: '18 – 25 triệu/tháng',
    skills: ['Python', 'FastAPI', 'PostgreSQL'],
    address: 'Lô D26, Khu đô thị mới Cầu Giấy, Hà Nội',
    desc: 'Phát triển API hiệu năng cao, đảm bảo bảo mật và khả năng mở rộng cho các dịch vụ tài chính số.',
  },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('jobs');
 
  return (
    <div className="min-h-screen flex flex-col bg-[#F3F8FE] porcelain-grid text-[#132C52]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#D4E5F7] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-[1360px] items-center justify-between gap-6 px-4 sm:px-8">
          <button
            type="button"
            onClick={() => setTab('jobs')}
            className="flex flex-col items-start leading-none cursor-pointer"
          >
            <span className="font-display text-2xl font-extrabold tracking-tight text-[#132C52]">
              BuddyCV<span className="text-[#F5A623]">.</span>
            </span>
            <span className="text-[10px] font-semibold text-[#4A9BE3] mt-0.5">
              Người bạn đồng hành CV
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {[
              { id: 'jobs' as Tab, label: 'Việc làm' },
              { id: 'companies' as Tab, label: 'Công ty & Bản đồ' },
              { id: 'analyzer' as Tab, label: 'Chấm điểm CV' },
              { id: 'analytics' as Tab, label: 'Thống kê' },
              { id: 'profile' as Tab, label: 'Hồ sơ CV' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative py-2 cursor-pointer transition-colors focus:outline-none ${
                  tab === item.id
                    ? 'text-[#132C52] font-bold'
                    : 'text-[#132C52]/65 hover:text-[#1D6EC2]'
                }`}
              >
                {item.label}
                {tab === item.id && (
                  <span className="absolute inset-x-0 -bottom-[19px] h-[3px] rounded-t-full bg-[#4A9BE3]" />
                )}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Thông báo"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4E5F7] bg-white text-[#132C52] hover:bg-[#E6F2FC] cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -top-1.5 -right-1.5 h-5 min-w-[20px] rounded-full bg-[#F5A623] text-[10px] font-extrabold text-[#132C52] flex items-center justify-center">
                2
              </span>
            </button>
           <HeaderAuthButton
  isActive={tab === 'login'}
  onClick={() => setTab(tab === 'login' ? 'jobs' : 'login')}
/>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-8 space-y-8">
        {/* Login Screen */}
        {tab === 'login' && <LoginView />}
        {/* Jobs View */}
      {tab === 'jobs' && <JobsView />}

        {/* Companies & Google Maps View */}
        {tab === 'companies' && <CompaniesView />}
      
        {tab === 'analyzer' && (
  <CVAnalyzerView jobs={SAMPLE_JOBS} defaultJobId={SAMPLE_JOBS[0].id} />
)}
{tab === 'analytics' && <AnalyticsView />}
{tab === 'profile' && <ProfileView />}
      </main>

      <footer className="mt-12 bg-[#132C52] text-[#D4E5F7] py-6 px-4 text-center text-xs">
        <span className="font-display text-sm font-extrabold text-white">
          BuddyCV<span className="text-[#F5A623]">.</span>
        </span>{' '}
        — Hệ thống tuyển dụng &amp; chấm điểm CV sinh viên.
      </footer>
    </div>
  );
}