import React from 'react';
import { EVENT_DATA, StakeholderItem } from '../data/event';
import { RoamingParade } from './RoamingSprites';

function StakeholderCard({
  item,
  highlight = false,
  fallbackLogoPath = null,
}: {
  item: StakeholderItem;
  highlight?: boolean;
  fallbackLogoPath?: string | null;
}) {
  const imgSrc = item.logoPath ?? fallbackLogoPath;
  return (
    <div
      className={`border-4 border-[#141426] p-5 sm:p-6 flex flex-col justify-between min-h-[220px] ${
        highlight ? 'bg-[#FFF1C1]' : 'bg-white'
      }`}
    >
      {imgSrc ? (
        <div className="mb-5 flex items-center justify-center bg-white border-2 border-[#141426]/15 p-3 h-40 sm:h-44 overflow-hidden">
          <img
            src={imgSrc}
            alt={item.name}
            referrerPolicy="no-referrer"
            className={`max-h-full max-w-full w-auto h-auto object-contain ${
              item.id === 'konya-mem' ? 'scale-[1.18]' : ''
            }`}
          />
        </div>
      ) : (
        <div className="mb-5 flex items-center justify-center bg-[#FDF9ED] border-2 border-[#141426]/15 p-4 h-40 sm:h-44 text-center">
          <p className="font-pixel text-2xl sm:text-3xl font-bold text-[#243F89] tracking-wide leading-tight">
            {item.shortName}
          </p>
        </div>
      )}

      <div>
        <h3 className="font-pixel text-xl sm:text-2xl font-bold text-[#141426] leading-snug">
          {item.name}
        </h3>
        <p className="mt-2 font-body text-xs sm:text-sm font-medium text-[#393B57]">
          {item.role}
        </p>
      </div>
    </div>
  );
}

export function Partners() {
  const { stakeholders } = EVENT_DATA;

  return (
    <section
      id="paydaslar"
      aria-labelledby="partners-heading"
      className="relative z-[40] overflow-hidden bg-[#FDF9ED] text-[#141426] pt-14 sm:pt-18 pb-0 border-b-4 border-[#141426]"
    >
      <div className="section-container">
        <div className="max-w-3xl">
          <p className="font-hud text-[11px] text-[#243F89]">
            ETKİNLİK KİMLİĞİ VE KURUMSAL PAYDAŞLAR
          </p>
          <h2
            id="partners-heading"
            className="mt-2 font-pixel text-3xl sm:text-4xl font-bold text-[#141426]"
          >
            Paydaşlar ve Eğitim İş Birliği
          </h2>
          <p className="mt-2 font-body text-xs sm:text-sm text-[#393B57]">
            {stakeholders.logoNote}
          </p>
        </div>

        {/* Row 1: Official Institutional Stakeholders (YEĞİTEK -> Konya İl MEM -> KTÜN) */}
        <div className="mt-8">
          <p className="font-pixel text-lg font-bold text-[#141426] mb-3">
            Kurumsal Paydaşlar
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stakeholders.institutionalPartners.map((partner) => (
              <StakeholderCard key={partner.id} item={partner} />
            ))}
          </div>
        </div>

        {/* Row 2: Organizer & Training Community (GençTEK Konya -> DOTT) */}
        <div className="mt-8">
          <p className="font-pixel text-lg font-bold text-[#141426] mb-3">
            Yürütücü Ekip ve Eğitim İş Birliği
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <StakeholderCard
              item={stakeholders.primaryIdentity}
              highlight
              fallbackLogoPath={EVENT_DATA.eventLogoPath}
            />
            <StakeholderCard item={stakeholders.trainingCommunity} />
          </div>
        </div>

        {/* Row 3: Host School & Web/Promo Contributors (Mehmet Tuza Pakpen MTAL -> Selçuklu MTAL) */}
        <div className="mt-8">
          <p className="font-pixel text-lg font-bold text-[#141426] mb-3">
            Ev Sahipliği ve Katkı Sunan Okullar
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {stakeholders.schoolContributors.map((school) => (
              <StakeholderCard key={school.id} item={school} />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <RoamingParade preset="campus" />
      </div>
    </section>
  );
}
