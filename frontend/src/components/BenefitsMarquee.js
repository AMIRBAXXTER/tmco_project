"use client";
import { Zap, BadgeCheck, Smartphone, Banknote } from "lucide-react";
const ITEMS = [[Zap,"تسویه ۳ نوبت در ماه"],[BadgeCheck,"مسیرهای زمان‌بندی‌شده"],[Smartphone,"اپلیکیشن اندروید و iOS"],[Banknote,"درآمد شفاف سرویس‌ها"]];
export default function BenefitsMarquee() {
    return (
        <div dir="ltr" className="tmco-benefits relative w-full overflow-hidden rounded-lg bg-[#EAF1FC] py-3">
            <div className="tmco-benefits-track">
                {[0,1].map(group => (
                    <div key={group} dir="rtl" aria-hidden={group === 1} className="tmco-benefits-group">
                        {ITEMS.map(([Icon,title]) => (
                            <div key={title} className="flex shrink-0 items-center gap-2 whitespace-nowrap text-[13px] font-medium text-[#075AA5]">
                                <Icon size={18} strokeWidth={2} className="shrink-0" />
                                <span>{title}</span>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
            <style jsx>{`
                .tmco-benefits-track { display:flex; width:max-content; animation:tmcoTicker 22s linear infinite; will-change:transform; }
                .tmco-benefits-group { display:flex; flex-shrink:0; align-items:center; gap:32px; padding-inline:16px; }
                @keyframes tmcoTicker { from { transform:translateX(-50%); } to { transform:translateX(0); } }
                @media (hover:hover) { .tmco-benefits:hover .tmco-benefits-track { animation-play-state:paused; } }
                @media (prefers-reduced-motion:reduce) { .tmco-benefits-track { animation:none; } .tmco-benefits { overflow-x:auto; } .tmco-benefits-group[aria-hidden="true"] { display:none; } }
            `}</style>
        </div>
    );
}
