"use client";

import { useEffect, useRef } from "react";

import {
    Globe,
    ExternalLink,
    Download,
    DownloadCloud,
    Route,
    CalendarDays,
    TrendingUp,
    Wallet,
    Package,
    Smartphone,
    Phone,
    Instagram,
    Linkedin,
    LoaderCircle,
    RefreshCw,
    Star
} from "lucide-react";

import TruckAnimation from "../../components/TruckAnimation";
import BenefitsMarquee from "../../components/BenefitsMarquee";

import { useLatestApp } from "../../hooks/useLatestApp";
import { track } from "../../lib/analytics";


// ==========================================
// Configuration
// ==========================================

const WEBSITE_URL = "https://www.tmcopars.ir";

const STORE_LINKS = {
    bazaar: "https://cafebazaar.ir/app/com.danaco.Raya_Mobile_KMP",
    myket: "https://myket.ir/app/com.danaco.Raya_Mobile_KMP",
    sibapp: "https://sibapp.com/applications/tmcodriver"
};

const SOCIAL_LINKS = {
    instagram: "https://www.instagram.com/tmco.pars/",
    linkedin: "https://www.linkedin.com/company/tmcopars/"
};

const COMPANY_PHONE =
    process.env.NEXT_PUBLIC_COMPANY_PHONE || "";


// ==========================================
// Features
// ==========================================

const FEATURES = [
    {
        id: "routes",
        icon: Route,
        title: "مسیرهای مشخص و زمان‌بندی‌شده"
    },
    {
        id: "settlement",
        icon: CalendarDays,
        title: "تسویه مطالبات در سه نوبت ماهانه"
    },
    {
        id: "income",
        icon: TrendingUp,
        title: "مشاهده تعرفه و درآمد سرویس‌ها"
    },
    {
        id: "wallet",
        icon: Wallet,
        title: "کیف پول و مشاهده اطلاعات مالی"
    },
    {
        id: "cargo",
        icon: Package,
        title: "حمل خرده‌بار با رعایت ظرفیت استاندارد"
    },
    {
        id: "application",
        icon: Smartphone,
        title: "اپلیکیشن اختصاصی رانندگان اندروید و iOS"
    }
];


// ==========================================
// Application Stores
// ==========================================

const STORES = [
    {
        id: "sibapp",
        title: "سیب‌اپ",
        image: "/Join/sibapp.webp",
        url: STORE_LINKS.sibapp,
        event: "sibapp_click"
    },
    {
        id: "myket",
        title: "مایکت",
        image: "/Join/myket.webp",
        url: STORE_LINKS.myket,
        event: "myket_click"
    },
    {
        id: "bazaar",
        title: "کافه‌بازار",
        image: "/Join/bazaar.webp",
        url: STORE_LINKS.bazaar,
        event: "bazaar_click"
    }
];


// ==========================================
// Shared Components
// ==========================================

function WebsiteLink({
    children,
    className = ""
}) {
    return (
        <a
            href={WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={className}
        >
            {children}
        </a>
    );
}


function FeatureCard({ icon: Icon, title }) {

    return (
        <article
            className="
                flex min-h-[112px]
                flex-col items-start
                justify-between gap-3
                rounded-2xl
                border border-gray-100
                bg-white p-4
                shadow-sm
                transition-all duration-300
                hover:-translate-y-1
                hover:border-blue-200
                hover:shadow-md
                md:min-h-[105px]
                md:p-5
            "
        >
            <div
                className="
                    flex h-10 w-10
                    items-center justify-center
                    rounded-md
                    bg-[#EAF1FC]
                    text-[#0072C6]
                "
            >
                <Icon size={22} strokeWidth={2.2} />
            </div>

            <span
                className="
                    text-sm font-medium
                    leading-7 text-gray-800
                    md:text-[14px]
                "
            >
                {title}
            </span>
        </article>
    );
}


function StoreButton({ store }) {

    return (
        <a
            href={store.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track(store.event)}
            className="
                flex min-h-[70px]
                flex-col items-center
                justify-center gap-1
                rounded-lg
                bg-[#EAF1FC]
                px-1 py-2
                text-[#064C80]
                shadow-md
                transition-all duration-200
                hover:-translate-y-1
                hover:bg-blue-100
                active:scale-95
            "
        >
            <img
                src={store.image}
                alt=""
                width={30}
                height={30}
                className="h-7 w-7 object-contain"
            />

            <span
                className="
                    text-[11px] font-bold
                    sm:text-xs
                "
            >
                {store.title}
            </span>
        </a>
    );
}


// ==========================================
// Main Page
// ==========================================

export default function JoinPage() {

    const downloadSectionRef = useRef(null);

    const {
        url: downloadUrl,
        status: downloadStatus,
        retry: retryDownload
    } = useLatestApp();


    // ======================================
    // Register Page View
    // ======================================

    useEffect(() => {

        track("page_view");

    }, []);


    // ======================================
    // Scroll to Download Section
    // ======================================

    const scrollToDownload = () => {

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        downloadSectionRef.current?.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "center"
        });

    };


    // ======================================
    // Render
    // ======================================

    return (

        <main
            dir="rtl"
            lang="fa"
            className="
                min-h-screen
                overflow-x-hidden
                bg-white
                text-gray-900
                md:bg-[#F3F8FB]
            "
        >

            {/* ============================= */}
            {/* Hero Section                  */}
            {/* ============================= */}

            <section
                className="
                    relative isolate
                    overflow-hidden
                    rounded-b-[26px]
                    bg-gradient-to-br
                    from-[#8BC5E9]
                    via-[#0878C7]
                    to-[#075AA5]
                    pb-9
                    text-white
                    shadow-lg
                    md:rounded-b-[22px]
                    md:bg-gradient-to-r
                    md:from-[#A8D9EE]
                    md:via-[#0869B6]
                    md:to-[#075AA5]
                    md:pb-6
                "
            >

                {/* Decorative Background */}

                <div
                    aria-hidden="true"
                    className="
                        pointer-events-none
                        absolute inset-0
                        -z-10 overflow-hidden
                    "
                >

                    <div
                        className="
                            absolute -left-20 -top-20
                            h-80 w-80
                            rounded-full
                            bg-white/15 blur-3xl
                        "
                    />

                    <div
                        className="
                            absolute bottom-0 right-0
                            h-48 w-72
                            rounded-full
                            bg-blue-400/20 blur-3xl
                        "
                    />

                    <span
                        className="
                            absolute left-[6%] top-[18%]
                            h-1.5 w-1.5
                            rounded-full bg-white
                        "
                    />

                    <span
                        className="
                            absolute right-[4%] top-[30%]
                            h-1 w-1
                            rounded-full bg-white
                        "
                    />

                    <svg
                        viewBox="0 0 1440 150"
                        preserveAspectRatio="none"
                        className="
                            absolute bottom-0
                            hidden h-32 w-full
                            opacity-20 md:block
                        "
                    >
                        <path
                            d="M-50 120 C350 0 850 150 1500 35"
                            fill="none"
                            stroke="white"
                            strokeWidth="2"
                            strokeDasharray="12 9"
                        />
                    </svg>

                </div>


                <div
                    className="
                        mx-auto max-w-[1080px]
                        px-5 pt-8
                        sm:px-7
                        md:pt-4
                    "
                >

                    {/* ===================== */}
                    {/* Header                */}
                    {/* ===================== */}

                    <header
                        className="
                            mb-6 flex
                            items-start
                            justify-between
                            md:mb-8
                            md:items-center
                        "
                    >

                        {/* TMCO Brand */}

                        <div
                            className="
                                flex items-center gap-3
                            "
                        >
                            <div
                                className="
                                    flex h-[78px] w-[78px]
                                    items-center justify-center
                                    rounded-md
                                    border border-white/40
                                    bg-white/20
                                    p-2
                                    md:h-11 md:w-11
                                    md:bg-white
                                "
                            >
                                <img
                                    src="/Join/logofull.svg"
                                    alt="لوگوی تمکو"
                                    width={80}
                                    height={80}
                                    className="
                                        h-full w-full
                                        object-contain
                                    "
                                />
                            </div>

                            <div
                                className="
                                    hidden flex-col
                                    text-right md:flex
                                "
                            >
                                <span className="font-bold">
                                    تمکو
                                </span>

                                <span
                                    className="
                                        text-[10px]
                                        text-white/80
                                    "
                                >
                                    TMCO Pars
                                </span>
                            </div>
                        </div>


                        {/* Website Button */}

                        <WebsiteLink
                            className="
                                flex items-center gap-2
                                rounded-lg
                                border border-white/50
                                bg-[#0069B7]
                                px-4 py-2.5
                                text-xs font-medium
                                text-white shadow-md
                                transition-colors
                                hover:bg-[#00589E]
                                md:rounded-full
                            "
                        >
                            <Globe size={16} />

                            ورود به سایت

                        </WebsiteLink>

                    </header>


                    {/* ===================== */}
                    {/* Hero Content          */}
                    {/* ===================== */}

                    <div
                        className="
                            grid grid-cols-1
                            items-center gap-8
                            md:grid-cols-2
                            md:gap-10
                        "
                    >

                        {/* Hero Text */}

                        <div
                            className="
                                flex flex-col
                                items-start gap-5
                                md:gap-7
                            "
                        >

                            {/* Hero Badge */}

                            <div
                                className="
                                    inline-flex
                                    items-center gap-2
                                    rounded-lg
                                    bg-white
                                    px-3 py-1.5
                                    text-[11px]
                                    font-bold
                                    text-[#0069B7]
                                    sm:text-xs
                                    md:rounded-full
                                "
                            >
                                <span
                                    className="
                                        h-2.5 w-2.5
                                        shrink-0 rounded-full
                                        bg-[#0072C6]
                                    "
                                />

                                همکاری مطمئن • مسیر مشخص • درآمد شفاف

                            </div>


                            <h1
                                className="
                                    text-[24px]
                                    font-bold
                                    leading-[1.8]
                                    sm:text-[28px]
                                    md:text-[30px]
                                    lg:text-[34px]
                                "
                            >
                                همکاری هوشمند، مسیر روشن با تمکو
                            </h1>


                            <p
                                className="
                                    text-sm
                                    font-medium
                                    leading-[2.1]
                                    text-white/90
                                    md:text-[15px]
                                "
                            >
                                دعوت به همکاری ویژه رانندگان،
                                مالکان خودروهای باری و شرکت‌های
                                حمل‌ونقل برای درآمد پایدار و
                                مدیریت هوشمند سفرها
                            </p>


                            {/* Desktop CTA Buttons */}

                            <div
                                className="
                                    hidden w-full
                                    flex-wrap items-center
                                    gap-3 md:flex
                                "
                            >

                                <WebsiteLink
                                    className="
                                        flex flex-1
                                        items-center
                                        justify-center gap-2
                                        rounded-full
                                        border border-white/60
                                        px-4 py-3.5
                                        text-xs font-bold
                                        transition-colors
                                        hover:bg-white/10
                                    "
                                >
                                    <ExternalLink size={16} />

                                    ورود به سایت

                                    <span dir="ltr">
                                        (www.tmcopars.ir)
                                    </span>

                                </WebsiteLink>


                                <button
                                    type="button"
                                    onClick={scrollToDownload}
                                    className="
                                        flex flex-1
                                        items-center
                                        justify-center gap-2
                                        rounded-full
                                        bg-white
                                        px-4 py-3.5
                                        text-xs font-bold
                                        text-[#0069B7]
                                        shadow-md
                                        transition-colors
                                        hover:bg-blue-50
                                    "
                                >
                                    <Download size={16} />

                                    دانلود اپلیکیشن رانندگان

                                </button>

                            </div>

                        </div>


                        {/* ================= */}
                        {/* Truck Visual      */}
                        {/* ================= */}

                        <div
                            className="
                                flex min-w-0
                                flex-col gap-5
                                md:gap-3
                            "
                        >

                            {/* Main Truck Image */}

                            <div
                                className="
                                    aspect-video
                                    overflow-hidden
                                    rounded-[20px]
                                    border-[4px]
                                    border-white/30
                                    bg-[#071B2E]
                                    shadow-lg
                                    md:rounded-[16px]
                                "
                            >
                                <img
                                    src="/images/tmco-truck.webp"
                                    alt="کامیون حمل‌ونقل شرکت تمکو"
                                    width={1200}
                                    height={675}
                                    loading="eager"
                                    fetchPriority="high"
                                    className="
                                        h-full w-full
                                        object-cover
                                    "
                                />
                            </div>


                            {/* Truck Animation */}

                            <div
                                className="
                                    w-full overflow-hidden
                                    rounded-xl
                                    border border-white/10
                                    bg-[#075BA7]
                                    shadow-inner
                                "
                            >
                                <TruckAnimation />
                            </div>

                        </div>

                    </div>

                </div>

            </section>


            {/* ============================= */}
            {/* Main Content                  */}
            {/* ============================= */}

            <div
                className="
                    mx-auto max-w-[1080px]
                    px-5 pb-8
                    sm:px-7
                    md:pb-12
                "
            >

                {/* ========================= */}
                {/* Benefits Marquee          */}
                {/* ========================= */}

                <div
                    className="
                        mx-auto mb-7 mt-5
                        max-w-[650px]
                        overflow-hidden
                        rounded-md
                    "
                >
                    <BenefitsMarquee />
                </div>


                {/* ========================= */}
                {/* Features Section          */}
                {/* ========================= */}

                <section
                    aria-labelledby="features-title"
                    className="mb-7"
                >

                    <h2
                        id="features-title"
                        className="
                            mb-6 text-center
                            text-[17px] font-bold
                            leading-8
                            text-[#0072C6]
                            md:text-[23px]
                        "
                    >
                        همه ابزارهای مورد نیاز رانندگان و
                        ناوگان در یک پلتفرم شفاف
                    </h2>


                    <div
                        className="
                            grid grid-cols-2
                            gap-3
                            md:grid-cols-3
                            md:gap-4
                        "
                    >
                        {FEATURES.map((feature) => (

                            <FeatureCard
                                key={feature.id}
                                icon={feature.icon}
                                title={feature.title}
                            />

                        ))}
                    </div>

                </section>


                {/* ========================= */}
                {/* Download & Website        */}
                {/* ========================= */}

                <div
                    className="
                        grid grid-cols-1
                        gap-6
                        md:grid-cols-[1.4fr_1fr]
                        md:gap-5
                    "
                >

                    {/* ===================== */}
                    {/* Download Section      */}
                    {/* ===================== */}

                    <section
                        id="download"
                        ref={downloadSectionRef}
                        aria-labelledby="download-title"
                        className="
                            relative
                            scroll-mt-6
                            overflow-hidden
                            rounded-[22px]
                            border border-gray-200
                            bg-white
                            p-4 pt-5
                            shadow-md
                            md:p-5
                        "
                    >

                        {/* Top Blue Border */}

                        <div
                            className="
                                absolute inset-x-0 top-0
                                h-[5px]
                                bg-gradient-to-l
                                from-[#075AA5]
                                to-[#008FD4]
                            "
                        />


                        {/* Download Header */}

                        <div
                            className="
                                mb-5 flex
                                items-start
                                justify-between gap-3
                            "
                        >

                            <div className="min-w-0">

                                <div
                                    className="
                                        mb-2 flex
                                        items-center gap-1
                                        text-xs
                                        text-[#0072C6]
                                    "
                                >
                                    <Star
                                        size={14}
                                        fill="currentColor"
                                    />

                                    نسخه جدید رانندگان

                                </div>


                                <h2
                                    id="download-title"
                                    className="
                                        text-[18px]
                                        font-bold
                                        leading-8
                                        md:text-[23px]
                                    "
                                >
                                    اپلیکیشن تمکو را همین الان نصب کنید
                                </h2>


                                <p
                                    className="
                                        mt-2 hidden
                                        text-xs leading-6
                                        text-gray-500
                                        md:block
                                    "
                                >
                                    سفارش‌های جدید را قبل از دیگران
                                    ببینید و درآمد خود را
                                    لحظه‌ای مدیریت کنید.
                                </p>

                            </div>


                            <div
                                className="
                                    flex h-12 w-12
                                    shrink-0
                                    items-center
                                    justify-center
                                    rounded-2xl
                                    bg-[#0072C6]
                                    text-white shadow-md
                                "
                            >
                                <DownloadCloud size={27} />
                            </div>

                        </div>


                        {/* ================= */}
                        {/* Download Options  */}
                        {/* ================= */}

                        <div
                            className="
                                grid grid-cols-4
                                gap-2
                                sm:gap-3
                                md:gap-5
                            "
                        >

                            {/* Direct APK Download */}

                            {downloadStatus === "ready" ? (

                                <a
                                    href={downloadUrl}
                                    onClick={() =>
                                        track("direct_click")
                                    }
                                    className="
                                        flex min-h-[70px]
                                        flex-col items-center
                                        justify-center gap-1
                                        rounded-lg
                                        bg-[#EAF1FC]
                                        px-1 py-2
                                        text-[#064C80]
                                        shadow-md
                                        transition-all
                                        duration-200
                                        hover:-translate-y-1
                                        hover:bg-blue-100
                                        active:scale-95
                                    "
                                >

                                    <img
                                        src="/images/tmco-logo.svg"
                                        alt=""
                                        width={30}
                                        height={30}
                                        className="
                                            h-7 w-7
                                            object-contain
                                        "
                                    />

                                    <span
                                        className="
                                            text-[11px]
                                            font-bold
                                            sm:text-xs
                                        "
                                    >
                                        دانلود مستقیم
                                    </span>

                                </a>

                            ) : (

                                <button
                                    type="button"
                                    disabled={
                                        downloadStatus === "loading"
                                    }
                                    onClick={retryDownload}
                                    className="
                                        flex min-h-[70px]
                                        flex-col items-center
                                        justify-center gap-1
                                        rounded-lg
                                        bg-[#EAF1FC]
                                        px-1 py-2
                                        text-[#064C80]
                                        shadow-md
                                        transition-all
                                        hover:bg-blue-100
                                        disabled:cursor-wait
                                        disabled:opacity-70
                                    "
                                >

                                    {downloadStatus === "loading" ? (

                                        <>

                                            <LoaderCircle
                                                size={25}
                                                className="
                                                    animate-spin
                                                    motion-reduce:animate-none
                                                "
                                            />

                                            <span
                                                className="
                                                    text-[10px]
                                                    font-medium
                                                "
                                            >
                                                در حال دریافت
                                            </span>

                                        </>

                                    ) : (

                                        <>

                                            <RefreshCw size={24} />

                                            <span
                                                className="
                                                    text-[11px]
                                                    font-bold
                                                "
                                            >
                                                تلاش مجدد
                                            </span>

                                        </>

                                    )}

                                </button>

                            )}


                            {/* Store Buttons */}

                            {STORES.map((store) => (

                                <StoreButton
                                    key={store.id}
                                    store={store}
                                />

                            ))}

                        </div>


                        {/* APK Error Message */}

                        {downloadStatus === "error" && (

                            <p
                                role="status"
                                className="
                                    mt-4 text-center
                                    text-xs leading-6
                                    text-gray-500
                                "
                            >
                                دریافت لینک دانلود مستقیم
                                امکان‌پذیر نبود. مجدداً تلاش کنید
                                یا از مارکت‌های دیگر استفاده کنید.
                            </p>

                        )}

                    </section>


                    {/* ===================== */}
                    {/* Website Section       */}
                    {/* ===================== */}

                    <section
                        className="
                            relative isolate
                            flex flex-col
                            justify-between
                            overflow-hidden
                            rounded-[22px]
                            bg-gradient-to-br
                            from-[#0066B8]
                            via-[#075CA6]
                            to-[#079AD4]
                            p-5 text-white
                            shadow-md
                        "
                    >

                        <div
                            aria-hidden="true"
                            className="
                                absolute -bottom-16
                                -left-16 -z-10
                                h-48 w-48
                                rounded-full
                                bg-cyan-300/20
                                blur-3xl
                            "
                        />


                        <div>

                            <div
                                className="
                                    mb-2 hidden
                                    items-center gap-2
                                    text-[11px]
                                    text-white/80
                                    md:flex
                                "
                            >
                                <Globe size={14} />

                                پورتال رسمی و پنل‌های آنلاین

                            </div>


                            <h2
                                className="
                                    mb-2 text-center
                                    text-[19px]
                                    font-bold leading-8
                                    md:text-right
                                    md:text-[21px]
                                "
                            >
                                ورود به وب‌سایت و پنل‌های آنلاین تمکو
                            </h2>


                            <p
                                className="
                                    text-center
                                    text-xs
                                    leading-7
                                    text-white/90
                                    md:text-right
                                "
                            >
                                برای ثبت‌نام آنلاین شرکت‌های
                                حمل‌ونقل، صاحبان بار و دسترسی
                                به پنل مشتریان و رانندگان وارد
                                سایت رسمی تمکو شوید.
                            </p>

                        </div>


                        <WebsiteLink
                            className="
                                mt-5 flex w-full
                                items-center
                                justify-center gap-2
                                rounded-full
                                bg-white
                                px-3 py-3.5
                                text-center
                                text-xs font-bold
                                text-[#0069B7]
                                shadow-sm
                                transition-colors
                                hover:bg-blue-50
                            "
                        >
                            <ExternalLink size={17} />

                            مشاهده سایت تمکو

                            <span dir="ltr">
                                
                            </span>

                        </WebsiteLink>

                    </section>

                </div>


                {/* ========================= */}
                {/* Footer / Contact          */}
                {/* ========================= */}

                <footer
                    className="
                        mt-7
                        rounded-2xl
                        bg-white
                        md:border
                        md:border-gray-100
                        md:p-5
                        md:shadow-sm
                    "
                >

                    <div
                        className="
                            flex flex-col gap-4
                            md:flex-row
                            md:items-center
                            md:justify-between
                        "
                    >

                        {/* Footer Text */}

                        <div>

                            <h3
                                className="
                                    text-right
                                    text-[15px]
                                    font-bold
                                    text-gray-800
                                "
                            >
                                ارتباط مستقیم و شبکه‌های اجتماعی
                            </h3>


                            <p
                                className="
                                    mt-2 hidden
                                    text-xs
                                    text-gray-500
                                    md:block
                                "
                            >
                                تمکو دستیار هوشمند در هر تصمیم لجستیکی
                            </p>

                        </div>


                        {/* Contact Links */}

                        <div
                            className="
                                grid grid-cols-3
                                gap-2
                                md:flex
                                md:gap-3
                            "
                        >

                            {/* Phone */}

                            {COMPANY_PHONE ? (

                                <a
                                    href={`tel:${COMPANY_PHONE}`}
                                    className="
                                        flex items-center
                                        justify-center gap-2
                                        rounded-lg
                                        border border-gray-100
                                        bg-white px-3 py-4
                                        text-xs shadow-sm
                                        transition-colors
                                        hover:bg-blue-50
                                    "
                                >
                                    <Phone
                                        size={17}
                                        className="text-[#0072C6]"
                                    />

                                    <span className="md:hidden">
                                        تلفن
                                    </span>

                                    <span
                                        dir="ltr"
                                        className="hidden md:block"
                                    >
                                        {COMPANY_PHONE}
                                    </span>

                                </a>

                            ) : (

                                <span
                                    aria-disabled="true"
                                    className="
                                        flex items-center
                                        justify-center gap-2
                                        rounded-lg
                                        border border-gray-100
                                        px-3 py-4
                                        text-xs text-gray-400
                                    "
                                >
                                    <Phone size={17} />

                                    تلفن

                                </span>

                            )}


                            {/* Instagram */}

                            <a
                                href={SOCIAL_LINKS.instagram}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="
                                    flex items-center
                                    justify-center gap-2
                                    rounded-lg
                                    border border-gray-100
                                    bg-white px-3 py-4
                                    text-xs shadow-sm
                                    transition-colors
                                    hover:bg-pink-50
                                "
                            >
                                <Instagram
                                    size={20}
                                    className="text-[#E4405F]"
                                />

                                <span className="md:hidden">
                                    اینستاگرام
                                </span>

                                <span
                                    dir="ltr"
                                    className="hidden md:block"
                                >
                                    tmco.pars
                                </span>

                            </a>


                            {/* LinkedIn */}

                            <a
                                href={SOCIAL_LINKS.linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="
                                    flex items-center
                                    justify-center gap-2
                                    rounded-lg
                                    border border-gray-100
                                    bg-white px-3 py-4
                                    text-xs shadow-sm
                                    transition-colors
                                    hover:bg-blue-50
                                "
                            >
                                <Linkedin
                                    size={20}
                                    className="text-[#0A66C2]"
                                />

                                <span className="md:hidden">
                                    لینکدین
                                </span>

                                <span
                                    dir="ltr"
                                    className="hidden md:block"
                                >
                                    Tmcopars
                                </span>

                            </a>

                        </div>

                    </div>


                    {/* Mobile Footer Slogan */}

                    <p
                        className="
                            mt-5 text-center
                            text-xs
                            leading-6
                            text-gray-500
                            md:hidden
                        "
                    >
                        تمکو دستیار هوشمند در هر تصمیم لجستیکی
                    </p>

                </footer>

            </div>

        </main>

    );

}