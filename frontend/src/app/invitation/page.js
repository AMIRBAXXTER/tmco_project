'use client'

import { useEffect, useRef, useState } from 'react'

const ASSETS = '/Invitation'
// 28 Azar 1405, 14:00 Tehran time (event start time).
const EVENT_DATE = new Date('2026-12-19T14:00:00+03:30').getTime()
const ADDRESS = 'هلدینگ فاخر – طبقه سوم – سالن اجتماعات'
const PHONE = '02191095436'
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
        volume: <><path d="M3 9v6h4l5 4V5L7 9H3Z" /><path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" /></>,
        pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>,
        clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
        phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.7 3a2 2 0 0 1-.6 2.1l-1.3 1.3a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.6l3 .7a2 2 0 0 1 1.7 2Z" />,
        globe: <><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18M5 7h14M5 17h14" /></>,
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

function Hero({ loading }) {
    const videoRef = useRef(null)
    const soundRequested = useRef(false)
    const [needsSound, setNeedsSound] = useState(true)

    useEffect(() => {
        const video = videoRef.current
        if (!video) return

        // Safari requires muted inline playback from the very beginning.
        video.defaultMuted = true
        video.muted = true
        video.playsInline = true
        video.setAttribute('muted', '')
        video.setAttribute('playsinline', '')
        video.setAttribute('webkit-playsinline', '')
    }, [])

    useEffect(() => {
        const video = videoRef.current
        if (!video || loading) return
        let disposed = false
        let pending = false
        let checkedSoundPolicy = false

        async function start() {
            if (disposed || pending || soundRequested.current || document.visibilityState === 'hidden') return
            pending = true
            try {
                // Retry after the loading overlay has been removed. Keep Safari muted.
                video.muted = true
                if (video.paused) await video.play()

                // Enable sound automatically only if the browser explicitly permits it.
                if (!checkedSoundPolicy && !disposed && !soundRequested.current) {
                    checkedSoundPolicy = true
                    if (typeof navigator.getAutoplayPolicy === 'function' && navigator.getAutoplayPolicy(video) === 'allowed') {
                        video.muted = false
                        try {
                            await video.play()
                            if (!disposed && !soundRequested.current) {
                                soundRequested.current = true
                                setNeedsSound(false)
                            }
                        } catch {
                            if (!disposed && !soundRequested.current) {
                                video.muted = true
                                await video.play().catch(() => {})
                            }
                        }
                    }
                }
            } catch {
                // Autoplay may also be blocked in Low Power Mode or by site settings.
                // The same sound button remains available to start the video manually.
            } finally {
                pending = false
            }
        }

        const frame = window.requestAnimationFrame(start)
        video.addEventListener('canplay', start)
        document.addEventListener('visibilitychange', start)
        window.addEventListener('pageshow', start)
        return () => {
            disposed = true
            window.cancelAnimationFrame(frame)
            video.removeEventListener('canplay', start)
            document.removeEventListener('visibilitychange', start)
            window.removeEventListener('pageshow', start)
        }
    }, [loading])

    async function enableSound() {
        const video = videoRef.current
        if (!video) return
        soundRequested.current = true
        // Unmute and play synchronously in the actual user gesture (important on iOS).
        video.muted = false
        try {
            await video.play()
            setNeedsSound(false)
        } catch {
            video.muted = true
            soundRequested.current = false
            setNeedsSound(true)
            try { await video.play() } catch { /* Leave the button visible for retry. */ }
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
                muted
                loop
                playsInline
                preload="auto"
            />
            <img src={`${ASSETS}/logo.svg`} alt="TMCO" className="invite-logo pointer-events-none absolute z-10 h-auto" />
            {needsSound && (
                <button type="button" onClick={enableSound} className="invite-sound absolute z-20 flex items-center gap-2 rounded-full border border-cyan-300/50 bg-[#061a36]/85 px-3 py-2 text-white shadow-lg transition hover:bg-[#103b61] focus-visible:outline focus-visible:outline-cyan-300">
                    <Icon name="volume" className="h-4 w-4 shrink-0" />
                    فعال‌سازی صدا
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
            <div className="min-w-0 flex-1 text-right">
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
                    {ADDRESS}
                </DetailCard>
                <DetailCard icon="clock" title="تاریخ برگزاری">
                    <div className="invite-event-schedule">
                        <time className="block" dateTime="2026-12-19">۲۸ آذر ۱۴۰۵</time>
                        <span className="block invite-event-hours"><time dateTime="14:00" dir="ltr">۱۴:۰۰</time> تا <time dateTime="16:00" dir="ltr">۱۶:۰۰</time></span>
                    </div>
                </DetailCard>
                <DetailCard icon="phone" title="شماره تماس" href={`tel:+98${PHONE.slice(1)}`}><bdi dir="ltr">{PHONE.replace(/^(\d{3})(\d+)$/, '$1-$2').replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)])}</bdi></DetailCard>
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
    const pageRef = useRef(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const page = pageRef.current
        if (!page) return
        const updateWidth = () => {
            // clientWidth excludes the vertical scrollbar, unlike 100vw.
            page.style.setProperty('--invite-viewport-width', `${document.documentElement.clientWidth}px`)
        }
        updateWidth()
        window.addEventListener('resize', updateWidth)
        const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateWidth) : null
        observer?.observe(document.documentElement)
        return () => {
            window.removeEventListener('resize', updateWidth)
            observer?.disconnect()
        }
    }, [])

    useEffect(() => {
        let cancelled = false
        let frame1 = 0
        let frame2 = 0
        let finished = false
        const cleanups = []
        const finish = () => {
            if (cancelled || finished) return
            finished = true
            window.clearTimeout(timeout)
            cleanups.forEach(cleanup => cleanup())
            // Give layout, fonts and the countdown two paint opportunities.
            frame1 = window.requestAnimationFrame(() => {
                frame2 = window.requestAnimationFrame(() => {
                    if (!cancelled) setLoading(false)
                })
            })
        }
        // Never block the invitation indefinitely on slow or failed media.
        const timeout = window.setTimeout(finish, 6500)

        function loadImage(path) {
            return new Promise(resolve => {
                const image = new window.Image()
                const done = () => {
                    image.onload = null
                    image.onerror = null
                    resolve()
                }
                cleanups.push(done)
                image.onload = () => {
                    if (typeof image.decode === 'function') {
                        image.decode().then(done, done)
                    } else done()
                }
                image.onerror = done
                image.src = path
            })
        }

        const video = pageRef.current?.querySelector('video')
        const videoReady = new Promise(resolve => {
            if (!video || video.readyState >= 2 || video.error) {
                resolve()
                return
            }
            const done = () => {
                video.removeEventListener('loadeddata', done)
                video.removeEventListener('canplay', done)
                video.removeEventListener('error', done)
                resolve()
            }
            cleanups.push(done)
            video.addEventListener('loadeddata', done)
            video.addEventListener('canplay', done)
            video.addEventListener('error', done)
        })

        const fontsReady = document.fonts?.ready || Promise.resolve()
        Promise.allSettled([
            loadImage(`${ASSETS}/logo.svg`),
            loadImage(`${ASSETS}/second.jpeg`),
            loadImage(`${ASSETS}/third.jpeg`),
            videoReady,
            fontsReady,
        ]).then(finish)

        return () => {
            cancelled = true
            window.clearTimeout(timeout)
            window.cancelAnimationFrame(frame1)
            window.cancelAnimationFrame(frame2)
            cleanups.forEach(cleanup => cleanup())
        }
    }, [])

    return (
        <main ref={pageRef} dir="rtl" className="tmco-invitation-page w-full max-w-none overflow-x-hidden bg-[#001030] text-white">
            {loading && (
                <div
                    role="status"
                    aria-live="polite"
                    className="invite-loading"
                    style={{ position: 'fixed', inset: 0, zIndex: 2147483647, background: '#001030', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '14px', color: '#e5f5ff', fontSize: '13px', textAlign: 'center' }}
                >
                    <span aria-hidden="true" className="invite-loading-spinner" style={{ display: 'block', width: '34px', height: '34px', boxSizing: 'border-box', border: '2px solid rgba(105, 228, 255, .18)', borderTopColor: '#69e4ff', borderRadius: '50%' }} />
                    <span dir="rtl" style={{ display: 'inline-flex', flexDirection: 'row', alignItems: 'baseline', gap: '.3em', whiteSpace: 'nowrap' }}>
                        <span>در حال بارگزاری</span>
                        <span dir="ltr">...</span>
                    </span>
                </div>
            )}
            <div className="tmco-invitation mx-auto w-full max-w-none" aria-busy={loading}>
                <Hero loading={loading} />
                <Countdown />
                <EventDetails />
            </div>
            <style jsx global>{`
                .invite-loading-spinner {
                    animation: tmcoInviteLoadingSpin .8s linear infinite;
                    box-shadow: 0 0 14px #35d4ff35;
                }
                @keyframes tmcoInviteLoadingSpin { to { transform: rotate(360deg); } }
                @media (prefers-reduced-motion: reduce) {
                    .invite-loading-spinner { animation: none; }
                }
                /* Full-bleed layout, without stretching any media or changing section proportions. */
                .tmco-invitation-page {
                    width: var(--invite-viewport-width, 100%);
                    max-width: none;
                    margin-inline: calc((100% - var(--invite-viewport-width, 100%)) / 2);
                    box-sizing: border-box;
                }
                .tmco-invitation { container-type: inline-size; width: 100%; max-width: none; }
                /* Keep the video at its original 16:9 size; add space above it. */
                .tmco-invitation .invite-hero {
                    padding-top: 10cqw;
                    background: linear-gradient(90deg, #001033, #001940 24%, #001030 53%, #00102f);
                }
                .tmco-invitation .invite-hero video { width: 100%; height: auto; aspect-ratio: 16 / 9; }
                .tmco-invitation .invite-logo { left: 1.7%; top: 1cqw; width: 7%; }
                .tmco-invitation .invite-sound { right: 2%; bottom: 3%; font-size: clamp(11px, 1.45cqw, 15px); }
                .tmco-invitation .invite-hero::after {
                    content: ''; position: absolute; z-index: 1; pointer-events: none;
                    top: 10cqw; left: 0; right: 0; height: 1.1cqw;
                    background: linear-gradient(to bottom, #001335b0, transparent);
                }
                .tmco-invitation .invite-countdown { aspect-ratio: 1080 / 615; background-size: 100% 100%; }
                /* Bottom edge of timer follows the luminous line at y=470/615. */
                .tmco-invitation .invite-countdown-content { position: absolute; inset-inline: 0; bottom: 23.6%; }
                .tmco-invitation .invite-intro { font-size: 2.55cqw; line-height: 1.8; margin-bottom: 3.25cqw; }
                .tmco-invitation .invite-heading { gap: 2.5cqw; font-size: 3.05cqw; line-height: 1.55; }
                .tmco-invitation .invite-heading-line { display: block; flex-shrink: 0; width: 7cqw; height: 2px; background: linear-gradient(90deg, transparent, #7beaff, transparent); box-shadow: 0 0 9px #35d4ff70; }
                .tmco-invitation .invite-timer { width: 79%; margin-top: 1.35cqw; border: 1px solid #65c9f282; border-radius: 4.6cqw; padding: 4.2cqw 6cqw; background: linear-gradient(160deg, #123f6966, #071c3db3 58%, #0e416c66); box-shadow: inset 0 0 22px #33b8ff28, 0 0 16px #00bfff1f; }
                .tmco-invitation .invite-unit { width: 16.5cqw; max-width: 19%; aspect-ratio: 1.12; border: 1px solid #6bcdf477; border-radius: 2cqw; background: linear-gradient(155deg, #174d7b6b, #061a38c9 55%, #16477080); box-shadow: inset 0 0 15px #1bb8ff30, 0 2px 6px #0003; }
                .tmco-invitation .invite-number { font-size: 4.55cqw; line-height: 1.3; }
                .tmco-invitation .invite-unit-label { font-size: 1.95cqw; margin-top: .5cqw; }
                .tmco-invitation .invite-colon { font-size: 4cqw; line-height: 1; }
                .tmco-invitation .invite-details { aspect-ratio: 1080 / 616; background-size: 100% 100%; padding-top: 4%; }
                .tmco-invitation .invite-details .invite-heading { font-size: 3.8cqw; justify-content: center; margin-inline: 0; text-align: center; }
                .tmco-invitation .invite-details .invite-heading-line { width: 11cqw; }
                .tmco-invitation .invite-detail-grid { width: 70%; margin-right: 3.5%; margin-left: auto; margin-top: 2.5cqw; gap: 1.7cqw; grid-template-columns: 1.2fr 1fr; }
                .tmco-invitation .invite-detail-card { min-height: 11.1cqw; padding: 1.45cqw 1.65cqw; gap: 1.2cqw; border: 1px solid #73b8e566; border-radius: 1.8cqw; background: linear-gradient(145deg, #15487470, #081f40c4 65%, #103b6370); box-shadow: inset 0 0 12px #399edc26, 0 2px 8px #0002; }
                .tmco-invitation .invite-detail-icon { width: 3.6cqw; height: 3.6cqw; filter: drop-shadow(0 0 4px #31d9ff90); }
                .tmco-invitation .invite-card-title { font-size: 2.05cqw; line-height: 1.4; }
                .tmco-invitation .invite-card-value { font-size: 1.65cqw; line-height: 1.55; margin-top: .85cqw; overflow-wrap: anywhere; }
                .tmco-invitation .invite-event-schedule { min-width: 0; line-height: 1.65; }
                .tmco-invitation .invite-event-hours time { display: inline-block; white-space: nowrap; }
                .tmco-invitation .invite-footer { margin-top: 3.8cqw; gap: 1.55cqw; font-size: 2cqw; line-height: 1.7; white-space: nowrap; }
                .tmco-invitation .invite-footer .invite-heading-line { width: 12cqw; }
                /* Visible, smooth neon breathing: animate only light, never the text or box size. */
                .tmco-invitation .invite-timer {
                    --glow-rest: inset 0 0 12px #33b8ff20, 0 0 6px #16b9ff24, 0 2px 10px #00d9ff30;
                    --glow-peak: inset 0 0 26px #33b8ff65, 0 0 22px #16b9ff99, 0 4px 30px #00d9ffb0;
                    --border-rest: #65c9f266;
                    --border-peak: #8aeaffee;
                    --glow-duration: 3.8s;
                }
                .tmco-invitation .invite-unit {
                    --glow-rest: inset 0 0 6px #1bb8ff20, 0 0 3px #3bcaff25;
                    --glow-peak: inset 0 0 18px #1bb8ff70, 0 0 15px #3bcaff99;
                    --border-rest: #6bcdf455;
                    --border-peak: #8aeaffee;
                    --glow-duration: 3.8s;
                }
                .tmco-invitation .invite-detail-card {
                    --glow-rest: inset 0 0 7px #399edc20, 0 0 3px #28bfff22;
                    --glow-peak: inset 0 0 19px #399edc75, 0 0 17px #28bfff90;
                    --border-rest: #73c9ef55;
                    --border-peak: #89e8ffdd;
                    --glow-duration: 4.2s;
                }
                .tmco-invitation :is(.invite-timer, .invite-unit, .invite-detail-card) {
                    box-shadow: var(--glow-rest);
                    border-color: var(--border-rest);
                    animation: tmcoInviteGlow var(--glow-duration) ease-in-out infinite;
                }
                .tmco-invitation .invite-timer-item:nth-child(2) .invite-unit,
                .tmco-invitation .invite-detail-card:nth-child(2) { animation-delay: -.55s; }
                .tmco-invitation .invite-timer-item:nth-child(3) .invite-unit,
                .tmco-invitation .invite-detail-card:nth-child(3) { animation-delay: -1.1s; }
                .tmco-invitation .invite-timer-item:nth-child(4) .invite-unit,
                .tmco-invitation .invite-detail-card:nth-child(4) { animation-delay: -1.65s; }
                @keyframes tmcoInviteGlow {
                    0%, 100% { box-shadow: var(--glow-rest); border-color: var(--border-rest); }
                    50% { box-shadow: var(--glow-peak); border-color: var(--border-peak); }
                }
                .tmco-invitation .invite-heading-line {
                    animation: tmcoInviteLineGlow 4.2s ease-in-out infinite;
                }
                @keyframes tmcoInviteLineGlow {
                    0%, 100% { opacity: .6; box-shadow: 0 0 5px #35d4ff45; }
                    50% { opacity: 1; box-shadow: 0 0 13px #35d4ffb0; }
                }
                @media (prefers-reduced-motion: reduce) {
                    .tmco-invitation :is(.invite-timer, .invite-unit, .invite-detail-card, .invite-heading-line) { animation: none; }
                    .tmco-invitation :is(.invite-timer, .invite-unit, .invite-detail-card) {
                        box-shadow: var(--glow-peak);
                        border-color: var(--border-peak);
                    }
                }
                @container (max-width: 560px) {
                    .tmco-invitation .invite-countdown { aspect-ratio: auto; min-height: max(285px, 60cqw); }
                    .tmco-invitation .invite-countdown-content { bottom: 25%; }
                    .tmco-invitation .invite-intro { font-size: clamp(14px, 3.6cqw, 20px); margin-bottom: 18px; }
                    .tmco-invitation .invite-heading { font-size: clamp(17px, 4.4cqw, 24px); }
                    .tmco-invitation .invite-timer { width: 90%; margin-top: 12px; padding: 18px 12px; border-radius: 22px; }
                    .tmco-invitation .invite-unit { width: 19%; max-width: none; min-height: 58px; border-radius: 12px; }
                    .tmco-invitation .invite-number { font-size: clamp(23px, 6cqw, 34px); }
                    .tmco-invitation .invite-unit-label { font-size: clamp(11px, 2.8cqw, 15px); }
                    .tmco-invitation .invite-colon { font-size: 23px; }
                    .tmco-invitation .invite-details { aspect-ratio: auto; min-height: 350px; padding: 16px 0 42px; }
                    .tmco-invitation .invite-details .invite-heading { font-size: clamp(19px, 4.7cqw, 26px); margin-inline: 3%; }
                    .tmco-invitation .invite-detail-grid { width: 69%; margin-right: 3%; margin-left: auto; margin-top: 12px; gap: 7px; grid-template-columns: 1.2fr 1fr; }
                    .tmco-invitation .invite-detail-card { min-height: 74px; padding: 7px 5px; gap: 4px; border-radius: 10px; }
                    .tmco-invitation .invite-detail-icon { width: clamp(14px, 4cqw, 19px); height: clamp(14px, 4cqw, 19px); }
                    .tmco-invitation .invite-card-title { font-size: clamp(10px, 2.65cqw, 14px); }
                    .tmco-invitation .invite-card-value { font-size: clamp(10px, 2.4cqw, 13px); margin-top: 4px; }
                    .tmco-invitation .invite-event-schedule { font-size: clamp(9px, 2.4cqw, 13px); line-height: 1.55; }
                    .tmco-invitation .invite-event-hours { margin-top: 2px; }
                    .tmco-invitation .invite-footer { margin-top: 15px; font-size: clamp(11px, 3cqw, 16px); gap: 7px; }
                    .tmco-invitation .invite-footer .invite-heading-line { width: 8cqw; }
                }
                @container (max-width: 350px) {
                    .tmco-invitation .invite-detail-grid { width: 69%; margin-right: 3%; margin-left: auto; gap: 5px; }
                    .tmco-invitation .invite-detail-icon { width: 13px; height: 13px; }
                    .tmco-invitation .invite-detail-card { padding: 6px 4px; gap: 3px; }
                    .tmco-invitation .invite-card-value { font-size: 10px; }
                }
            `}</style>
        </main>
    )
}
