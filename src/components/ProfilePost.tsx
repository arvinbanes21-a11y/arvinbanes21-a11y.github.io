import { profile } from '@/content/site';

const PHOTO = '/about-portrait.jpg';
const handle = profile.social.twitter?.split('/').pop() ?? 'arvin';

// A crop of the photo, zoomed to `zoom` and centred near (x%, y%).
const crop = (x: number, y: number, zoom: number) => ({
  backgroundImage: `url(${PHOTO})`,
  backgroundSize: `${zoom * 100}% auto`,
  backgroundPosition: `${x}% ${y}%`,
});

const icon = 'h-[22px] w-[22px] fill-none stroke-navy stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]';

/** Arvin's photo framed as a social post, after his reference: big Saffron name behind it, detail
 *  crops and pills down the left, a barcode sticker on the corner. Generic post chrome, no brand. */
export default function ProfilePost() {
  return (
    <figure aria-label={`Photo of ${profile.name}`} className="relative mx-auto w-full max-w-[400px] pb-10 pt-[clamp(60px,6.8vw,90px)] md:mx-0">
      {/* Giant name behind the card */}
      <span aria-hidden className="pointer-events-none absolute left-0 top-0 select-none font-display uppercase leading-[0.8] text-[#FFB012] text-[clamp(84px,9.5vw,128px)] tracking-[-0.02em]">
        Arvin
      </span>

      {/* Pills and detail crops down the left */}
      <div aria-hidden className="absolute left-0 top-[30%] z-10 flex flex-col items-start gap-2">
        <span className="rounded-full bg-navy px-3 py-1 text-[11px] font-semibold text-cream">Say hi</span>
        <span className="rounded-full bg-navy px-3 py-1 text-[11px] font-semibold text-cream">@{handle}</span>
        <div className="mt-2 flex flex-col gap-2">
          {[crop(37, 30, 4.2), crop(72, 31, 3), crop(90, 50, 3)].map((style, i) => (
            <div key={i} style={style} className="h-14 w-14 rounded-md border-[3px] border-[#FFB012] bg-cream shadow-[0_6px_14px_rgba(8,32,82,0.14)]" />
          ))}
        </div>
      </div>

      {/* The post */}
      <div className="relative ml-auto mr-2 w-[68%] overflow-hidden rounded-[14px] bg-white shadow-[0_18px_40px_-12px_rgba(8,32,82,0.28)]">
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          <div style={crop(37, 30, 6)} className="h-8 w-8 shrink-0 rounded-full ring-2 ring-[#FFB012] ring-offset-2 ring-offset-white" />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="flex items-center gap-1 truncate text-[13px] font-semibold">
              {handle}
              <svg viewBox="0 0 24 24" aria-label="Verified" className="h-3.5 w-3.5 shrink-0 fill-[#3897f0]">
                <path d="M12 1.5l2.6 1.9 3.2-.2 1 3 2.7 1.8-.9 3.1.9 3.1-2.7 1.8-1 3-3.2-.2L12 22.5l-2.6-1.9-3.2.2-1-3-2.7-1.8.9-3.1-.9-3.1 2.7-1.8 1-3 3.2.2z" />
                <path d="M7.8 12.2l2.8 2.8 5.6-5.6" className="fill-none stroke-white stroke-[2.2]" />
              </svg>
            </p>
            <p className="truncate text-[11px] text-navy/60">Iloilo, Philippines</p>
          </div>
          <span className="rounded-md bg-navy px-3 py-1 text-[11px] font-semibold text-cream">Follow</span>
          <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 fill-navy"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element -- static export, already sized */}
        <img src={PHOTO} alt={`${profile.name} on a beach in Iloilo`} width={720} height={1115} loading="lazy" decoding="async" className="block aspect-[4/5] w-full object-cover object-[50%_45%]" />

        <div aria-hidden className="px-3 pb-3 pt-2.5">
          <div className="flex items-center gap-3.5">
            <svg viewBox="0 0 24 24" className={`${icon} !fill-[#ed4956] !stroke-[#ed4956]`}><path d="M12 20.5s-7.5-4.6-9.2-9.3C1.7 8 3.8 4.5 7.3 4.5c2 0 3.4 1.1 4.7 2.8 1.3-1.7 2.7-2.8 4.7-2.8 3.5 0 5.6 3.5 4.5 6.7-1.7 4.7-9.2 9.3-9.2 9.3z" /></svg>
            <svg viewBox="0 0 24 24" className={icon}><path d="M20.5 11.6a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.5-4.4A8.4 8.4 0 1 1 20.5 11.6z" /></svg>
            <svg viewBox="0 0 24 24" className={icon}><path d="M21.5 3 10 13.5M21.5 3l-7 18-4.5-7.5L2.5 9z" /></svg>
            <svg viewBox="0 0 24 24" className={`${icon} ml-auto`}><path d="M19 21l-7-5.5L5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1z" /></svg>
          </div>
          <p className="mt-2 text-[12px]">Liked by <b>you</b> and <b>others</b></p>
          <p className="mt-0.5 text-[12px]"><b>{handle}</b> Recharging before the next build.</p>
          <p className="mt-1 text-[10px] uppercase tracking-[0.06em] text-navy/50">November 2026</p>
        </div>
      </div>

      {/* Barcode sticker */}
      <div aria-hidden className="absolute bottom-0 right-[-4px] z-10 rotate-[-4deg] rounded-sm bg-white px-2.5 pb-1.5 pt-2 shadow-[0_8px_18px_-6px_rgba(8,32,82,0.3)]">
        <div className="h-7 w-24 bg-[repeating-linear-gradient(90deg,#082052_0_2px,transparent_2px_3px,#082052_3px_4px,transparent_4px_7px,#082052_7px_10px,transparent_10px_12px)]" />
        <p className="mt-1 text-center font-display text-[11px] uppercase tracking-[0.12em]">Make it simple</p>
      </div>
    </figure>
  );
}
