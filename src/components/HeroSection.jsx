import React from 'react';

export default function HeroSection() {
  return (
    <section
      className="hero-section-gradient hero-section-wave-pad pt-32 sm:pt-36 overflow-hidden w-full max-w-full"
      id="hero"
    >
      {/* Dekorasi lengkung biru lembut di belakang siswa */}
      <svg
        className="hero-bg-hill"
        viewBox="0 0 1440 700"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="heroHillGrad" x1="0.25" y1="0" x2="0.88" y2="1">
            <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.56" />
            <stop offset="55%" stopColor="#BFDBFE" stopOpacity="0.36" />
            <stop offset="100%" stopColor="#DBEAFE" stopOpacity="0.14" />
          </linearGradient>
        </defs>
        <path
          d="M410 700C455 445 645 215 930 135C1155 72 1350 115 1440 190V700H410Z"
          fill="url(#heroHillGrad)"
        />
      </svg>

      <div className="hero-inner-container max-w-[1100px] mx-auto px-5 sm:px-8 relative z-10">
        <div className="tablet-12col-grid hero-layout-grid grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-6 lg:gap-6 items-center">
          <div className="md-col-span-6 lg:col-span-6 xl:col-span-6 hero-heading-slot">
            <h1 className="hero-main-title hero-item">
              <span className="hero-title-line hero-gradient-text">
                Privat Berkualitas,
              </span>{' '}
              <span className="hero-title-line hero-gradient-text">
                Dekat &amp;{' '}
                <span className="relative inline-block hero-gradient-text">
                  Terpercaya!
                  <svg
                    className="hero-underline-svg"
                    viewBox="0 0 180 12"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 9C52 3 128 3 176 8"
                      stroke="#60A5FA"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </span>
            </h1>
          </div>

          <div className="md-col-span-6 lg:col-span-6 xl:col-span-6 hero-body-slot">
            <p className="hero-subtitle-text hero-item delay-150 text-[#475569] mt-6 leading-relaxed">
              Layanan bimbingan belajar privat dan online terpercaya di Sampit. Dengan sistem guru datang langsung ke rumah <span className="whitespace-nowrap">(1-on-1)</span>, kami mendampingi siswa dari PAUD sampai SMA secara personal, ramah, dan terarah. Kami mendukung peningkatan prestasi akademik hingga kemampuan mengaji dengan metode yang menyenangkan.
            </p>

            <div className="hero-item delay-250 flex flex-wrap items-center gap-4 mt-9">
              <a className="btn-sky hero-cta-btn" href="#kontak">
                Daftar Sekarang
              </a>
              <a className="btn-outline-modern hero-cta-btn" href="#program">
                Lihat Program
              </a>
            </div>
          </div>

          <div className="hero-item delay-200 md-col-span-6 lg:col-span-6 xl:col-span-6 hero-students-col">
            <div className="hero-students-showcase">
              <div className="hero-students-float">
                <img
                  src={`${import.meta.env.BASE_URL}assets/images/hero-students.webp`}
                  alt="Siswa-siswi berprestasi Bimbel Mumtaz Sampit"
                  width="900"
                  height="584"
                  fetchPriority="high"
                  loading="eager"
                  decoding="sync"
                  className="hero-students-img"
                />
              </div>
              <div className="hero-students-shadow" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>

      {/* Gelombang lembut pemisah bawah menuju bagian putih */}
      <svg
        className="hero-bottom-wave"
        viewBox="0 0 1440 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 36C255 10 475 74 795 88C1075 100 1285 68 1440 34V120H0V36Z"
          fill="#BFDBFE"
          fillOpacity="0.34"
        />
        <path
          d="M0 78C290 108 565 110 890 88C1150 70 1320 66 1440 78V120H0V78Z"
          fill="#FFFFFF"
        />
      </svg>
    </section>
  );
}
