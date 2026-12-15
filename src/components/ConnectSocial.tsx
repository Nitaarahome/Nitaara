import { ArrowUpRight, Instagram } from 'lucide-react';

interface ConnectSocialProps {
  instagramUrl?: string;
}

function getInstagramLabel(url: string): string {
  try {
    const parsed = new URL(url);
    const segment = parsed.pathname.split('/').filter(Boolean)[0];
    if (segment) return `@${segment}`;
  } catch {
    // Ignore parse error
  }
  return 'Instagram';
}

export function ConnectSocial({ instagramUrl }: ConnectSocialProps) {
  const cleanUrl = (instagramUrl ?? '').trim();
  const handleLabel = cleanUrl ? getInstagramLabel(cleanUrl) : '';

  return (
    <section
      id="social"
      className="py-16 md:py-20 bg-gradient-to-b from-[#FAF6EE] to-[#F4ECDC] border-t border-[#E5DCCB]"
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-10">
        <div className="bg-[#FFFDF8] border border-[#E5DCCB] rounded-lg p-8 md:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-xs">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9E7835]">
              Connect on Social Media
            </p>
            <h2 className="mt-2 font-serif text-3xl md:text-4xl font-normal tracking-tight text-[#231E18]">
              Inside the <span className="italic text-[#9E7835]">nitaara</span> journal.
            </h2>
            <p className="mt-3 text-sm md:text-[15px] leading-relaxed text-[#5E5448]">
              Explore everyday corner styling, artisanal brass and textile pairings, and sneak peeks of limited seasonal editions as they leave the workshop.
            </p>
          </div>

          <div className="shrink-0">
            {cleanUrl ? (
              <a
                href={cleanUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-6 py-3.5 min-h-[48px] bg-[#241F19] hover:bg-[#15120E] text-white text-sm font-medium rounded-full transition-colors duration-150 shadow-xs"
              >
                <Instagram className="w-4 h-4 text-[#D8B467] shrink-0" aria-hidden="true" />
                <span>Follow {handleLabel} on Instagram</span>
                <ArrowUpRight className="w-4 h-4 text-white/80 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <div className="inline-flex items-center gap-3 px-5 py-3 bg-[#FAF6EE] border border-[#DDD2BE] rounded-lg text-xs text-[#5E5448]">
                <Instagram className="w-4 h-4 text-[#9E7835] shrink-0" aria-hidden="true" />
                <span>Instagram link coming soon — add yours in Store Admin.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
