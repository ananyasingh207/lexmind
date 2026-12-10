import React from "react";
import Link from "next/link";
import Image from "next/image";

interface AuthSplitLayoutProps {
  headlinePrefix: string;
  headlineHighlight: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthSplitLayout({
  headlinePrefix,
  headlineHighlight,
  subtitle,
  children,
}: AuthSplitLayoutProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#F4F7FC] via-[#F9FBFE] to-[#EDF2FA] text-[#172642]">
      {/* Diagonal Soft Ice-Blue Left Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#E6EEF8] hidden lg:block"
        style={{ clipPath: "polygon(0 0, 58% 0, 42% 100%, 0% 100%)" }}
      />

      {/* Upright Classical Courthouse Columns Graphic (Bottom Left) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 w-64 sm:w-80 lg:w-[360px] opacity-60 select-none"
      >
        <svg
          viewBox="0 0 360 225"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto"
        >
          <defs>
            <linearGradient id="colGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#D4DFEE" />
              <stop offset="100%" stopColor="#B8C7DC" />
            </linearGradient>
            <linearGradient id="pedimentGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DCE5F2" />
              <stop offset="100%" stopColor="#BCCBDD" />
            </linearGradient>
          </defs>
          <g>
            {/* Pediment Roof */}
            <polygon
              points="-20,76 165,20 345,76"
              fill="url(#pedimentGrad)"
              stroke="#9FB1C8"
              strokeWidth="1.5"
            />
            <polygon
              points="16,70 165,30 308,70"
              fill="#CBD7E7"
              stroke="#A8B9CF"
              strokeWidth="1"
            />
            {/* Entablature / Cornice */}
            <rect
              x="-16"
              y="76"
              width="358"
              height="15"
              fill="#D4DFEE"
              stroke="#9FB1C8"
              strokeWidth="1.2"
            />
            <rect
              x="-10"
              y="91"
              width="346"
              height="13"
              fill="#C3D1E3"
              stroke="#9FB1C8"
              strokeWidth="1"
            />

            {/* Column 1 */}
            <rect x="10" y="104" width="44" height="14" rx="2" fill="#C9D6E6" stroke="#9FB1C8" />
            <rect x="16" y="118" width="32" height="120" fill="url(#colGrad)" stroke="#9FB1C8" />
            <line x1="24" y1="120" x2="24" y2="230" stroke="#A6B7CD" strokeWidth="1.5" />
            <line x1="32" y1="120" x2="32" y2="230" stroke="#A6B7CD" strokeWidth="1.5" />
            <line x1="40" y1="120" x2="40" y2="230" stroke="#A6B7CD" strokeWidth="1.5" />

            {/* Column 2 */}
            <rect x="98" y="104" width="44" height="14" rx="2" fill="#C9D6E6" stroke="#9FB1C8" />
            <rect x="104" y="118" width="32" height="120" fill="url(#colGrad)" stroke="#9FB1C8" />
            <line x1="112" y1="120" x2="112" y2="230" stroke="#A6B7CD" strokeWidth="1.5" />
            <line x1="120" y1="120" x2="120" y2="230" stroke="#A6B7CD" strokeWidth="1.5" />
            <line x1="128" y1="120" x2="128" y2="230" stroke="#A6B7CD" strokeWidth="1.5" />

            {/* Column 3 */}
            <rect x="186" y="104" width="44" height="14" rx="2" fill="#C9D6E6" stroke="#9FB1C8" />
            <rect x="192" y="118" width="32" height="120" fill="url(#colGrad)" stroke="#9FB1C8" />
            <line x1="200" y1="120" x2="200" y2="230" stroke="#A6B7CD" strokeWidth="1.5" />
            <line x1="208" y1="120" x2="208" y2="230" stroke="#A6B7CD" strokeWidth="1.5" />
            <line x1="216" y1="120" x2="216" y2="230" stroke="#A6B7CD" strokeWidth="1.5" />

            {/* Column 4 */}
            <rect x="274" y="104" width="44" height="14" rx="2" fill="#C9D6E6" stroke="#9FB1C8" />
            <rect x="280" y="118" width="32" height="120" fill="url(#colGrad)" stroke="#9FB1C8" />
            <line x1="288" y1="120" x2="288" y2="230" stroke="#A6B7CD" strokeWidth="1.5" />
            <line x1="296" y1="120" x2="296" y2="230" stroke="#A6B7CD" strokeWidth="1.5" />
            <line x1="304" y1="120" x2="304" y2="230" stroke="#A6B7CD" strokeWidth="1.5" />
          </g>
        </svg>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 min-h-screen max-w-7xl mx-auto px-6 sm:px-12 py-10 flex flex-col lg:flex-row items-center justify-between gap-12">
        {/* Left Editorial Brand Column */}
        <div className="w-full lg:w-[50%] flex flex-col justify-start lg:self-stretch">
          <div className="lg:pt-2">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/logos/LexMindLogo.png"
                alt="LexMind"
                width={250}
                height={72}
                className="h-12 sm:h-14 w-auto object-contain mix-blend-multiply"
                priority
              />
            </Link>
          </div>

          <div className="mt-8 sm:mt-10 lg:mt-14 pb-8 max-w-xl">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.18] text-[#172642]">
              {headlinePrefix}{" "}
              <span className="text-[#F97316]">{headlineHighlight}</span>
            </h1>

            <div className="w-10 h-1 bg-[#F97316] rounded-full my-5" />

            <p className="text-base sm:text-[17px] text-slate-600 leading-relaxed max-w-md">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Right Floating Card Column */}
        <div className="w-full lg:w-[46%] flex flex-col items-center justify-center">
          {children}
        </div>
      </div>
    </div>
  );
}

