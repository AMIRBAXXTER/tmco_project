
'use client'

import { useState, useEffect, useRef } from 'react'
import MotionEffect from "@/animations/MotionEffect";

const STORE_LINKS = {
    bazaar: "https://cafebazaar.ir/app/com.danaco.Raya_Mobile_KMP",
    myket: "https://myket.ir/app/com.danaco.Raya_Mobile_KMP",
    sibapp: "https://sibapp.com/applications/tmcodriver"
};

const FEATURES = [
    { title: "انتخاب هوشمند ارائه‌دهندگان حمل‌ونقل" },
    { title: "مدیریت یکپارچه سفارش‌ها" },
    { title: "مدیریت کامل فرآیند حمل‌ونقل" },
    { title: "پیگیری وضعیت محموله به صورت لحظه‌ای" },
];

const downloadCardClass = `
    group flex min-h-[116px] sm:min-h-[156px]
    flex-col items-center justify-center
    gap-2 rounded-2xl border border-gray-200
    bg-white p-4 text-center
    transition-all duration-200
    hover:border-[#3C9BD8]
    hover:bg-[#F5FAFF]
    hover:shadow-sm
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-[#3C9BD8]
`;

function DownloadIcon({ className = "" }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <path d="M12 3v12" />
            <path d="m7 10 5 5 5-5" />
            <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
        </svg>
    );
}

function StoreDownloadCard({ href, image, title, subtitle }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={downloadCardClass}
        >
            <img
                src={image}
                alt=""
                width={360}
                height={160}
                className="w-[126px] h-[56px] object-contain"
            />

            <span className="text-sm font-bold text-[#121212]">
                {title}
            </span>

            <span className="text-xs text-gray-500">
                {subtitle}
            </span>
        </a>
    );
}

export default function DriverDetail() {

    const [downloadUrl, setDownloadUrl] = useState(null);
    const [downloadStatus, setDownloadStatus] = useState("loading");
    const [retryCount, setRetryCount] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const dialogRef = useRef(null);

    // باز کردن مودال
    const openDownloadModal = () => {
        if (dialogRef.current && !dialogRef.current.open) {
            dialogRef.current.showModal();
            setIsModalOpen(true);
        }
    };

    // بستن مودال
    const closeDownloadModal = () => {
        dialogRef.current?.close();
    };

    // جلوگیری از اسکرول صفحه پشت مودال
    useEffect(() => {
        if (!isModalOpen) return;

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previousOverflow;
        };

    }, [isModalOpen]);

    // دریافت آخرین نسخه APK
    useEffect(() => {

        let isCancelled = false;
        let activeController = null;
        let retryTimer = null;
        let resolveRetry = null;

        const MAX_RETRIES = 4;
        const RETRY_DELAYS = [1000, 2000, 4000];
        const REQUEST_TIMEOUT = 10000;

        const fetchLatest = async () => {

            for (
                let attempt = 1;
                attempt <= MAX_RETRIES;
                attempt++
            ) {

                if (isCancelled) return;

                const controller = new AbortController();
                activeController = controller;

                const timeout = setTimeout(() => {
                    controller.abort();
                }, REQUEST_TIMEOUT);

                try {

                    const res = await fetch(
                        "https://core.tmcopars.ir/core/client/mobile/app/latest/",
                        {
                            signal: controller.signal,
                            cache: "no-store",
                        }
                    );

                    if (!res.ok) {
                        throw new Error(
                            `HTTP Error: ${res.status}`
                        );
                    }

                    const data = await res.json();

                    if (!data?.app_file) {
                        throw new Error(
                            "APK file URL not found"
                        );
                    }

                    const fullUrl = new URL(
                        data.app_file,
                        "https://core.tmcopars.ir"
                    ).href;

                    if (!isCancelled) {

                        setDownloadUrl(fullUrl);
                        setDownloadStatus("ready");

                        console.log("Full URL:", fullUrl);
                    }

                    return;

                } catch (err) {

                    if (isCancelled) return;

                    console.warn(
                        `Attempt ${attempt}/${MAX_RETRIES} failed:`,
                        err
                    );

                    if (attempt === MAX_RETRIES) {

                        setDownloadStatus("error");

                        console.error(
                            "Failed to fetch latest APK after all retries:",
                            err
                        );

                        return;
                    }

                } finally {

                    clearTimeout(timeout);
                    activeController = null;
                }

                // تأخیر قبل از تلاش مجدد
                await new Promise((resolve) => {

                    resolveRetry = resolve;

                    retryTimer = setTimeout(() => {
                        retryTimer = null;
                        resolveRetry = null;
                        resolve();
                    }, RETRY_DELAYS[attempt - 1]);

                });
            }
        };

        fetchLatest();

        return () => {

            isCancelled = true;

            activeController?.abort();

            clearTimeout(retryTimer);

            resolveRetry?.();
        };

    }, [retryCount]);

    // تلاش مجدد دستی در صورت عدم دریافت لینک
    const retryDirectDownload = () => {

        setDownloadStatus("loading");
        setDownloadUrl(null);
        setRetryCount((previous) => previous + 1);

    };

    return (

        <div className="w-full lg:w-3/4 h-auto md:h-full lg:mr-20">

            {/* عنوان اپلیکیشن */}

            <MotionEffect effect="slideRight">

                <span className="text-[#3C9BD8] font-bold text-2xl">
                    اپلیکیشن راننده تمکو
                </span>

            </MotionEffect>

            {/* معرفی اپلیکیشن */}

            <MotionEffect effect="slideUp">

                <h2 className="font-bold text-md md:text-2xl text-[#121212] my-5">
                    انتخاب بهترین مسیر، تنها با یک کلیک
                </h2>

                <p className="w-full md:w-4/5 text-right">
                    اپلیکیشن راننده تمکو، تمام نیازهای حمل‌ونقل
                    را در یک بستر هوشمند و ساده در اختیار
                    رانندگان قرار می‌دهد.
                </p>

            </MotionEffect>

            {/* ویژگی‌ها */}

            <MotionEffect effect="fadeIn">

                <span className="my-8 text-2xl font-bold block">
                    ویژگی‌ها:
                </span>

                {FEATURES.map((feature) => (

                    <div key={feature.title}>

                        <h3 className="text-[#121212] font-bold text-lg mb-5">
                            {feature.title}
                        </h3>

                    </div>

                ))}

            </MotionEffect>

            {/* دکمه‌های اصلی */}

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-6 mt-7">

                <button
                    type="button"
                    onClick={openDownloadModal}
                    aria-haspopup="dialog"
                    className="
                        w-full sm:w-1/2
                        bg-[#3C9BD8]
                        text-center text-white
                        font-bold py-3 rounded-xl
                        transition-colors duration-200
                        hover:bg-[#036FD0]
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-[#3C9BD8]
                        focus-visible:ring-offset-2
                    "
                >
                    دانلود اپلیکیشن
                </button>

                <a
                    href="https://core.tmcopars.ir/accounts/signup"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="
                        w-full sm:w-1/2
                        bg-white text-center
                        text-[#3C9BD8]
                        border border-[#3C9BD8]
                        font-bold py-3 rounded-xl
                        transition-colors duration-200
                        hover:bg-[#c6e8ff]
                    "
                >
                    ثبت نام راننده
                </a>

            </div>

            {/* مودال دانلود اپلیکیشن */}

            <dialog
                ref={dialogRef}
                dir="rtl"
                aria-labelledby="driver-download-title"
                aria-describedby="driver-download-description"
                onClose={() => setIsModalOpen(false)}
                onClick={(event) => {
                    if (event.target === event.currentTarget) {
                        closeDownloadModal();
                    }
                }}
                className="
                    fixed inset-0 m-auto
                    w-[92vw] max-w-[680px]
                    max-h-[85vh] max-h-[85dvh]
                    overflow-y-auto overscroll-contain
                    [scrollbar-width:none]
                    [&::-webkit-scrollbar]:hidden
                    rounded-2xl sm:rounded-3xl
                    border-0 bg-white p-0
                    text-[#121212]
                    shadow-2xl
                    backdrop:bg-black/50
                    backdrop:backdrop-blur-sm
                "
            >

                <div className="p-4 sm:p-7">

                    {/* هدر مودال */}

                    <div className="flex items-start justify-between gap-3">

                        <div>

                            <h2
                                id="driver-download-title"
                                className="text-lg sm:text-xl font-bold"
                            >
                                دانلود اپلیکیشن راننده تمکو
                            </h2>

                            <p
                                id="driver-download-description"
                                className="mt-2 text-xs sm:text-sm leading-6 text-gray-500"
                            >
                                روش موردنظر خود را برای دانلود انتخاب کنید.
                            </p>

                        </div>

                        <button
                            type="button"
                            onClick={closeDownloadModal}
                            aria-label="بستن پنجره دانلود"
                            autoFocus
                            className="
                                shrink-0 flex items-center justify-center
                                w-10 h-10 rounded-full
                                bg-gray-100 text-gray-500
                                transition-colors
                                hover:bg-gray-200 hover:text-gray-900
                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-[#3C9BD8]
                            "
                        >

                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                aria-hidden="true"
                            >
                                <path d="M18 6 6 18" />
                                <path d="m6 6 12 12" />
                            </svg>

                        </button>

                    </div>

                    <div className="border-t border-gray-100 my-5" />

                    {/* بخش اندروید */}

                    <section aria-labelledby="android-download-title">

                        <div className="flex items-center gap-2 mb-4">

                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="23"
                                height="23"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#34A853"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <rect
                                    x="6"
                                    y="2"
                                    width="12"
                                    height="20"
                                    rx="3"
                                />
                                <path d="M11 18h2" />
                            </svg>

                            <h3
                                id="android-download-title"
                                className="font-bold text-sm sm:text-base"
                            >
                                نسخه اندروید
                            </h3>

                            <span
                                dir="ltr"
                                className="text-xs text-gray-400"
                            >
                                Android
                            </span>

                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

                            {/* ۱. دانلود از بازار */}

                            <StoreDownloadCard
                                href={STORE_LINKS.bazaar}
                                image="/DownloadLogos/bazaar.webp"
                                title="دانلود از بازار"
                                subtitle="Cafe Bazaar"
                            />

                            {/* ۲. دانلود از مایکت */}

                            <StoreDownloadCard
                                href={STORE_LINKS.myket}
                                image="/DownloadLogos/myket.webp"
                                title="دانلود از مایکت"
                                subtitle="Myket"
                            />

                            {/* ۳. دانلود مستقیم */}

                            {downloadStatus === "ready" && downloadUrl ? (

                                <a
                                    href={downloadUrl}
                                    download
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`
                                        ${downloadCardClass}
                                        !border-[#B9DFF7]
                                        !bg-[#F5FAFF]
                                        text-[#3C9BD8]
                                        hover:!bg-[#EAF5FF]
                                    `}
                                >

                                    <div className="h-14 flex items-center justify-center">
                                        <DownloadIcon />
                                    </div>

                                    <span className="text-sm font-bold text-[#036FD0]">
                                        دانلود مستقیم
                                    </span>

                                    <span className="text-xs text-gray-500">
                                        آخرین نسخه APK
                                    </span>

                                </a>

                            ) : downloadStatus === "loading" ? (

                                <div
                                    role="status"
                                    aria-live="polite"
                                    className="
                                        flex min-h-[116px] sm:min-h-[156px]
                                        flex-col items-center justify-center
                                        gap-2 rounded-2xl border
                                        border-gray-200 bg-gray-50 p-4
                                    "
                                >

                                    <div className="h-14 flex items-center justify-center">

                                        <span className="
                                            w-7 h-7 rounded-full
                                            border-[3px] border-gray-200
                                            border-t-[#3C9BD8]
                                            motion-safe:animate-spin
                                        " />

                                    </div>

                                    <span className="text-sm font-bold text-gray-500">
                                        دانلود مستقیم
                                    </span>

                                    <span className="text-xs text-gray-400">
                                        در حال دریافت لینک...
                                    </span>

                                </div>

                            ) : (

                                <button
                                    type="button"
                                    onClick={retryDirectDownload}
                                    className={downloadCardClass}
                                >

                                    <div className="h-14 flex items-center justify-center">

                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="30"
                                            height="30"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="#3C9BD8"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            aria-hidden="true"
                                        >
                                            <path d="M20 11a8 8 0 1 0-2 6" />
                                            <path d="M20 4v7h-7" />
                                        </svg>

                                    </div>

                                    <span className="text-sm font-bold text-[#036FD0]">
                                        تلاش مجدد
                                    </span>

                                    <span className="text-xs text-gray-500">
                                        خطا در دریافت لینک مستقیم
                                    </span>

                                </button>

                            )}

                        </div>

                    </section>

                    <div className="border-t border-gray-100 my-5" />

                    {/* بخش iOS */}

                    <section aria-labelledby="ios-download-title">

                        <div className="flex items-center gap-2 mb-4">

                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="23"
                                height="23"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                aria-hidden="true"
                            >
                                <path d="M17.05 12.54c.03 3.04 2.67 4.05 2.7 4.06-.02.07-.42 1.46-1.39 2.9-.84 1.24-1.72 2.48-3.09 2.5-1.35.03-1.79-.8-3.34-.8s-2.04.77-3.32.83c-1.33.05-2.35-1.35-3.2-2.59-1.75-2.54-3.08-7.17-1.29-10.3.89-1.55 2.48-2.53 4.21-2.56 1.31-.03 2.55.89 3.35.89.81 0 2.32-1.1 3.91-.94.67.03 2.55.27 3.76 2.04-.1.06-2.25 1.31-2.23 3.97zM14.54 4.86c.71-.86 1.19-2.05 1.06-3.23-1.03.04-2.28.69-3.02 1.55-.67.76-1.26 1.97-1.1 3.13 1.15.09 2.34-.59 3.06-1.45z" />
                            </svg>

                            <h3
                                id="ios-download-title"
                                className="font-bold text-sm sm:text-base"
                            >
                                نسخه آیفون
                            </h3>

                            <span
                                dir="ltr"
                                className="text-xs text-gray-400"
                            >
                                iOS
                            </span>

                        </div>

                        {/* ۴. دانلود از سیب‌اپ */}

                        <a
                            href={STORE_LINKS.sibapp}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="
                                group flex items-center
                                justify-between gap-3
                                rounded-2xl border border-gray-200
                                bg-white p-3 sm:p-4
                                transition-all duration-200
                                hover:border-[#3C9BD8]
                                hover:bg-[#F5FAFF]
                                hover:shadow-sm
                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-[#3C9BD8]
                            "
                        >

                            <img
                                src="/DownloadLogos/sibapp.webp"
                                alt=""
                                width={360}
                                height={160}
                                className="
                                    w-[90px] sm:w-[126px]
                                    h-[48px] sm:h-[56px]
                                    shrink-0 object-contain
                                "
                            />

                            <div className="flex flex-col gap-1 flex-1">

                                <span className="text-xs sm:text-sm font-bold">
                                    دانلود از سیب‌اپ
                                </span>

                                <span className="text-[11px] sm:text-xs text-gray-500">
                                    مخصوص کاربران آیفون
                                </span>

                            </div>

                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="
                                    shrink-0 text-gray-400
                                    transition-transform
                                    group-hover:-translate-x-1
                                    group-hover:text-[#3C9BD8]
                                "
                                aria-hidden="true"
                            >
                                <path d="m15 18-6-6 6-6" />
                            </svg>

                        </a>

                    </section>

                    {/* فوتر مودال */}

                    <div className="
                        flex items-center justify-center
                        gap-2 mt-6 text-gray-400
                    ">

                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
                            <path d="m9 12 2 2 4-4" />
                        </svg>

                        <span className="text-[10px] sm:text-xs">
                            دانلود از منابع معرفی‌شده توسط تمکو
                        </span>

                    </div>

                </div>

            </dialog>

        </div>

    );
}
