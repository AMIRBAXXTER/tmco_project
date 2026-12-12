'use client'

import { useEffect, useRef, useState } from 'react'

const ASSETS = '/Invitation'
// 26 Azar 1405, 14:00 Tehran time (reception time in the reference design).
const EVENT_DATE = new Date('2026-12-17T14:00:00+03:30').getTime()
const ADDRESS = 'تهران، بزرگراه شهید همت، مرکز همایش‌های بین‌المللی TMCO'
const PHONE = '02188775500'
const numberFormat = new Intl.NumberFormat('fa-IR', {
    minimumIntegerDigits: 2,
    useGrouping: false,
})

function getTimeLeft() {
    const total = Math.max(0, Math.ceil((EVENT_DATE - Date.now()) / 1000))
    return {
        days: Math.floor(total / 86400),
        hours: Math.floor((total % 86400) / 3600),
        minutes: Math.floor((total % 3600) / 60),
        seconds: total % 60,
    }
}

function Icon({ name, className = '' }) {
    const paths = {
        pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>,
        clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
        phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.7 3a2 2 0 0 1-.6 2.1l-1.3 1.3a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.6l3 .7a2 2 0 0 1 1.7 2Z" />,
        globe: <><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18M5 7h14M5 17h14" /></>,
        volume: <><path d="M3 9v6h4l5 4V5L7 9H3Z" /><path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" /></>,
    }
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
            {paths[name]}
        </svg>
    )
}

function SectionTitle({ children, id }) {
    return (
        <h2 id={id} className="invite-heading flex items-center justify-center font-bold text-white">
            <span aria-hidden="true" className="invite-heading-line" />
            {children}
            <span aria-hidden="true" className="invite-heading-line" />
        </h2>
    )
}

function Hero() {
    const videoRef = useRef(null)
    const [needsSound, setNeedsSound] = useState(false)
    const [needsPlay, setNeedsPlay] = useState(false)

    useEffect(() => {
        const video = videoRef.current
        if (!video) return
        let disposed = false

        async function start() {
            // Try autoplay WITH sound first. Browser policy may reject it.
            video.muted = false
            video.volume = 1
            try {
                await video.play()
            } catch {
                if (disposed) return
                video.muted = true
                setNeedsSound(true)
                try {
                    await video.play()
                } catch {
                    if (!disposed) setNeedsPlay(true)
                }
            }
        }
        start()
        return () => { disposed = true }
    }, [])

    async function enableSound() {
        const video = videoRef.current
        if (!video) return
        // Invoked directly by a real click, so autoplay restrictions can be lifted.
        video.muted = false
        video.volume = 1
        try {
            await video.play()
            setNeedsSound(false)
            setNeedsPlay(false)
        } catch {
            video.muted = true
            setNeedsSound(true)
            try {
                await video.play()
                setNeedsPlay(false)
            } catch {
                setNeedsPlay(true)
            }
        }
    }

    return (
        <section className="invite-hero relative isolate w-full overflow-hidden" aria-label="دعوت‌نامه تصویری رویداد تمکو">
            <h1 className="sr-only">این بار، آینده میزبان شماست؛ رونمایی از رایا</h1>
            <video
                ref={videoRef}
                src={`${ASSETS}/first.mp4`}
                className="block h-full w-full object-contain"
                autoPlay
                loop
                playsInline
                preload="auto"
            />
            <img src={`${ASSETS}/logo.svg`} alt="TMCO" className="invite-logo pointer-events-none absolute z-10 h-auto" />
            {(needsSound || needsPlay) && (
                <button type="button" onClick={enableSound} className="invite-sound absolute z-20 flex items-center gap-2 rounded-full border border-cyan-300/50 bg-[#061a36]/85 px-3 py-2 text-white shadow-lg transition hover:bg-[#103b61] focus-visible:outline focus-visible:outline-cyan-300">
                    <Icon name="volume" className="h-4 w-4 shrink-0" />
                    {needsPlay ? 'پخش ویدیو با صدا' : 'فعال‌سازی صدا'}
                </button>
            )}
        </section>
    )
}

function Countdown() {
    const [remaining, setRemaining] = useState(null)
    useEffect(() => {
        const update = () => setRemaining(getTimeLeft())
        update()
        const timer = window.setInterval(update, 1000)
        document.addEventListener('visibilitychange', update)
        return () => {
            window.clearInterval(timer)
            document.removeEventListener('visibilitychange', update)
        }
    }, [])

    const units = [
        ['days', 'روز'], ['hours', 'ساعت'], ['minutes', 'دقیقه'], ['seconds', 'ثانیه'],
    ]
    const ended = remaining && Object.values(remaining).every(value => value === 0)

    return (
        <section aria-labelledby="countdown-title" className="invite-countdown relative isolate w-full bg-no-repeat text-center" style={{ backgroundImage: `url('${ASSETS}/second.jpeg')` }}>
            <div className="invite-countdown-content mx-auto flex flex-col items-center">
                <p className="invite-intro text-slate-100">
                    {ended ? 'زمان رویداد رونمایی از رایا فرا رسیده است' : <>تا رونمایی از <strong className="font-bold">رایا</strong> زمان زیادی نمانده است</>}
                </p>
                <SectionTitle id="countdown-title">زمان باقی‌مانده تا رویداد</SectionTitle>
                <div dir="ltr" role="timer" aria-live="off" className="invite-timer flex items-center justify-between">
                    {units.map(([key, label], index) => (
                        <div key={key} className="invite-timer-item contents">
                            {index > 0 && <span aria-hidden="true" className="invite-colon font-bold text-slate-100">:</span>}
                            <div className="invite-unit flex min-w-0 flex-col items-center justify-center">
                                <span className="invite-number font-extrabold tabular-nums text-white">{remaining ? numberFormat.format(remaining[key]) : '––'}</span>
                                <span className="invite-unit-label font-medium text-cyan-300/90">{label}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

function DetailCard({ icon, title, children, href, external = false }) {
    const content = (
        <>
            <Icon name={icon} className="invite-detail-icon shrink-0 text-cyan-300" />
            <div className="min-w-0 flex-1 text-center">
                <h3 className="invite-card-title font-bold text-white">{title}</h3>
                <div className="invite-card-value text-slate-100">{children}</div>
            </div>
        </>
    )
    const classes = 'invite-detail-card flex min-w-0 items-start transition-colors'
    return href ? (
        <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined} className={`${classes} hover:bg-cyan-400/10 focus-visible:outline focus-visible:outline-cyan-300`}>{content}</a>
    ) : <div className={classes}>{content}</div>
}

function EventDetails() {
    const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`
    return (
        <section aria-labelledby="details-title" className="invite-details relative isolate w-full bg-no-repeat" style={{ backgroundImage: `url('${ASSETS}/third.jpeg')` }}>
            <SectionTitle id="details-title">اطلاعات رویداد</SectionTitle>
            <div className="invite-detail-grid grid grid-cols-2">
                <DetailCard icon="pin" title="آدرس محل برگزاری" href={mapUrl} external>
                    تهران، بزرگراه شهید همت،<br />مرکز همایش‌های بین‌المللی <bdi>TMCO</bdi>
                </DetailCard>
                <DetailCard icon="clock" title="ساعت پذیرش"><time dateTime="14:00" dir="ltr">۱۴:۰۰</time></DetailCard>
                <DetailCard icon="phone" title="شماره تماس" href={`tel:+98${PHONE.slice(1)}`}><bdi dir="ltr">۰۲۱-۸۸۷۷۵۵۰۰</bdi></DetailCard>
                <DetailCard icon="globe" title="وب‌سایت" href="https://www.tmcopars.ir" external><bdi dir="ltr">www.tmcopars.ir</bdi></DetailCard>
            </div>
            <footer className="invite-footer flex items-center justify-center text-slate-100">
                <span aria-hidden="true" className="invite-heading-line" />
                <span>دعوت اختصاصی</span><span aria-hidden="true">|</span><span>روز ملی حمل‌ونقل</span>
                <span aria-hidden="true" className="invite-heading-line" />
            </footer>
        </section>
    )
}

export default function Page() {
    return (
        <main dir="rtl" className="w-full overflow-x-hidden bg-[#061a38] text-white">
            <div className="tmco-invitation mx-auto w-full max-w-[1080px]">
                <Hero />
                <Countdown />
                <EventDetails />
            </div>
            <style jsx global>{`
                .tmco-invitation { container-type: inline-size; }
                .tmco-invitation .invite-hero { aspect-ratio: 16 / 9; background: #05172f; }
                .tmco-invitation .invite-logo { left: 1.7%; top: 2%; width: 7%; }
                .tmco-invitation .invite-sound { right: 2%; bottom: 3%; font-size: clamp(11px, 1.45cqw, 15px); }
                .tmco-invitation .invite-countdown { aspect-ratio: 1080 / 615; background-size: 100% 100%; padding-top: 12.6%; }
                .tmco-invitation .invite-intro { font-size: 2.55cqw; line-height: 1.8; margin-bottom: 3.25cqw; }
                .tmco-invitation .invite-heading { gap: 2.5cqw; font-size: 3.05cqw; line-height: 1.55; }
                .tmco-invitation .invite-heading-line { display: block; flex-shrink: 0; width: 7cqw; height: 2px; background: linear-gradient(90deg, transparent, #7beaff, transparent); box-shadow: 0 0 9px #35d4ff70; }
                .tmco-invitation .invite-timer { width: 79%; margin-top: 1.35cqw; border: 1px solid #65c9f282; border-radius: 4.6cqw; padding: 4.2cqw 6cqw; background: linear-gradient(160deg, #123f6966, #071c3db3 58%, #0e416c66); box-shadow: inset 0 0 22px #33b8ff28, 0 0 16px #00bfff1f; }
                .tmco-invitation .invite-unit { width: 16.5cqw; max-width: 19%; aspect-ratio: 1.12; border: 1px solid #6bcdf477; border-radius: 2cqw; background: linear-gradient(155deg, #174d7b6b, #061a38c9 55%, #16477080); box-shadow: inset 0 0 15px #1bb8ff30, 0 2px 6px #0003; }
                .tmco-invitation .invite-number { font-size: 4.55cqw; line-height: 1.3; }
                .tmco-invitation .invite-unit-label { font-size: 1.95cqw; margin-top: .5cqw; }
                .tmco-invitation .invite-colon { font-size: 4cqw; line-height: 1; }
                .tmco-invitation .invite-details { aspect-ratio: 1080 / 616; background-size: 100% 100%; padding-top: 5.2%; }
                .tmco-invitation .invite-details .invite-heading { font-size: 3.8cqw; }
                .tmco-invitation .invite-details .invite-heading-line { width: 11cqw; }
                .tmco-invitation .invite-detail-grid { width: 70%; margin-right: 3.5%; margin-left: auto; margin-top: 3cqw; gap: 1.7cqw; grid-template-columns: 1.2fr 1fr; }
                .tmco-invitation .invite-detail-card { min-height: 11.1cqw; padding: 1.45cqw 1.65cqw; gap: 1.2cqw; border: 1px solid #73b8e566; border-radius: 1.8cqw; background: linear-gradient(145deg, #15487470, #081f40c4 65%, #103b6370); box-shadow: inset 0 0 12px #399edc26, 0 2px 8px #0002; }
                .tmco-invitation .invite-detail-icon { width: 3.6cqw; height: 3.6cqw; filter: drop-shadow(0 0 4px #31d9ff90); }
                .tmco-invitation .invite-card-title { font-size: 2.05cqw; line-height: 1.4; }
                .tmco-invitation .invite-card-value { font-size: 1.65cqw; line-height: 1.55; margin-top: .85cqw; overflow-wrap: anywhere; }
                .tmco-invitation .invite-footer { margin-top: 4.7cqw; gap: 1.55cqw; font-size: 2cqw; line-height: 1.7; white-space: nowrap; }
                .tmco-invitation .invite-footer .invite-heading-line { width: 12cqw; }
                @container (max-width: 560px) {
                    .tmco-invitation .invite-countdown { aspect-ratio: auto; min-height: 285px; padding: 45px 0 48px; }
                    .tmco-invitation .invite-intro { font-size: clamp(14px, 3.6cqw, 20px); margin-bottom: 18px; }
                    .tmco-invitation .invite-heading { font-size: clamp(17px, 4.4cqw, 24px); }
                    .tmco-invitation .invite-timer { width: 90%; margin-top: 12px; padding: 18px 12px; border-radius: 22px; }
                    .tmco-invitation .invite-unit { width: 19%; max-width: none; min-height: 58px; border-radius: 12px; }
                    .tmco-invitation .invite-number { font-size: clamp(23px, 6cqw, 34px); }
                    .tmco-invitation .invite-unit-label { font-size: clamp(11px, 2.8cqw, 15px); }
                    .tmco-invitation .invite-colon { font-size: 23px; }
                    .tmco-invitation .invite-details { aspect-ratio: auto; min-height: 350px; padding: 24px 0 42px; }
                    .tmco-invitation .invite-details .invite-heading { font-size: clamp(21px, 5cqw, 28px); }
                    .tmco-invitation .invite-detail-grid { width: 84%; margin-right: 3%; margin-top: 18px; gap: 8px; grid-template-columns: 1.2fr 1fr; }
                    .tmco-invitation .invite-detail-card { min-height: 86px; padding: 8px 6px; gap: 5px; border-radius: 11px; }
                    .tmco-invitation .invite-detail-icon { width: 19px; height: 19px; }
                    .tmco-invitation .invite-card-title { font-size: clamp(11px, 2.9cqw, 16px); }
                    .tmco-invitation .invite-card-value { font-size: clamp(10px, 2.65cqw, 15px); margin-top: 5px; }
                    .tmco-invitation .invite-footer { margin-top: 22px; font-size: clamp(11px, 3cqw, 16px); gap: 7px; }
                    .tmco-invitation .invite-footer .invite-heading-line { width: 8cqw; }
                }
                @container (max-width: 350px) {
                    .tmco-invitation .invite-detail-grid { width: 94%; margin-inline: auto; }
                    .tmco-invitation .invite-detail-icon { width: 15px; height: 15px; }
                }
            `}</style>
        </main>
    )
}
