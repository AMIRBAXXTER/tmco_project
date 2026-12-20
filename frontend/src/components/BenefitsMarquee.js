import {Zap,BadgeCheck,Smartphone,Banknote} from 'lucide-react';
const items=[[Zap,'تسویه ۳ نوبت در ماه'],[BadgeCheck,'مسیرهای زمان‌بندی‌شده'],[Smartphone,'اپلیکیشن اندروید و iOS'],[Banknote,'درآمد شفاف سرویس‌ها']];
export default function BenefitsMarquee(){return <div className="marquee"><div className="marquee-track">{[0,1].map(n=><div className="marquee-group" key={n} aria-hidden={n===1?true:undefined}>{items.map(([Icon,label])=><span key={label}><Icon size={17}/>{label}</span>)}</div>)}</div></div>}
