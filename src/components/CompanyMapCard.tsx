import { Check, Copy, ExternalLink, MapPin, Navigation } from 'lucide-react';
import { useEffect, useState } from 'react';

export interface CompanyOffice {
  city: string;
  label: string;
  address: string;
}

interface CompanyMapCardProps {
  companyName: string;
  headquarters: string;
  offices: CompanyOffice[];
}

export function buildGoogleMapsDirectionsUrl(destination: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

export function buildGoogleMapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function CompanyMapCard({ companyName, headquarters, offices }: CompanyMapCardProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSelectedIdx(0);
    setCopied(false);
  }, [companyName]);

  const safeOffices: CompanyOffice[] =
    offices.length > 0
      ? offices
      : [
          {
            city: headquarters,
            label: 'Trụ sở chính',
            address: `${companyName}, ${headquarters}`,
          },
        ];

  const activeOffice = safeOffices[selectedIdx] ?? safeOffices[0];
  const fullDestination = activeOffice.address.toLowerCase().includes(companyName.toLowerCase())
    ? activeOffice.address
    : `${companyName}, ${activeOffice.address}`;
  const embedQuery = `${activeOffice.address}, Việt Nam`;

  const embedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(embedQuery)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  const directionsUrl = buildGoogleMapsDirectionsUrl(fullDestination);
  const searchUrl = buildGoogleMapsSearchUrl(fullDestination);

  const handleCopyAddress = () => {
    navigator.clipboard?.writeText(activeOffice.address).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="rounded-2xl border border-[#D4E5F7] bg-white p-6 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#132C52] flex items-center gap-2">
            <MapPin className="h-5 w-5 text-[#1D6EC2] shrink-0" />
            Bản đồ &amp; chỉ đường
          </h2>
          <p className="text-xs text-[#4B6285] mt-0.5">
            Chọn chi nhánh bên dưới để xem vị trí và mở chỉ đường trực tiếp trên Google Maps.
          </p>
        </div>

        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5A623] px-4 py-2 text-xs font-bold text-[#132C52] hover:bg-[#FFB938] transition-colors whitespace-nowrap"
        >
          <Navigation className="h-3.5 w-3.5" />
          Chỉ đường trên Google Maps
        </a>
      </div>

      {safeOffices.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {safeOffices.map((office, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <button
                key={`${office.city}-${office.label}-${idx}`}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#1D6EC2] bg-[#132C52] text-white'
                    : 'border-[#D4E5F7] bg-[#F3F8FE] text-[#132C52] hover:border-[#4A9BE3] hover:bg-[#E6F2FC]'
                }`}
              >
                {office.city} · {office.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="relative h-72 sm:h-80 w-full overflow-hidden rounded-xl border border-[#D4E5F7] bg-[#E6F2FC]">
        <iframe
          key={embedSrc}
          title={`Bản đồ văn phòng ${companyName} - ${activeOffice.label}`}
          src={embedSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>

      <div className="rounded-xl border border-[#E6F2FC] bg-[#F8FBFF] p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#1D6EC2]">
              {activeOffice.city} · {activeOffice.label}
            </p>
            <p className="text-xs text-[#132C52] mt-0.5 leading-relaxed">{activeOffice.address}</p>
          </div>
          <button
            type="button"
            onClick={handleCopyAddress}
            className="inline-flex items-center gap-1 rounded-lg border border-[#D4E5F7] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#132C52] hover:bg-[#E6F2FC] cursor-pointer shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Đã chép
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Chép
              </>
            )}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#132C52] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1D6EC2] transition-colors"
          >
            <Navigation className="h-3.5 w-3.5 text-[#FFB938]" />
            Chỉ đường ngay
          </a>
          <a
            href={searchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4E5F7] bg-white px-3.5 py-2 text-xs font-semibold text-[#132C52] hover:border-[#1D6EC2] hover:text-[#1D6EC2] transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Mở trên Google Maps
          </a>
        </div>
      </div>
    </section>
  );
}