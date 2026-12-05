import React from 'react';
import Link from 'next/link';
import { MapPin, Radio, Activity, ArrowLeft } from 'lucide-react';

export default function HomePage() {
  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-red-500 selection:text-white">
      
      {/* الهيدر (شريط التنقل العلوي) مع اللوجو */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
          
          {/* قسم الشعار والاسم */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-800 bg-slate-900 flex items-center justify-center shadow-md p-1">
              <img 
                src="/logo.png" 
                alt="شعار منصة ملاذ" 
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="text-xl font-bold tracking-wide text-white">ملاذ <span className="text-red-500 font-light text-sm">(AegisGrid)</span></span>
              <p className="text-xs text-slate-400">منظومة الاستجابة الذكية وإدارة الطوارئ</p>
            </div>
          </div>
          
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <Link className="hover:text-red-400 transition" href="/">الرئيسية</Link>
            <Link className="hover:text-red-400 transition" href="/sos">نداء الاستغاثة (SOS)</Link>
            <Link className="hover:text-red-400 transition" href="/command-center">غرفة العمليات</Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs md:text-sm flex items-center gap-2 shadow-lg shadow-red-600/20 transition cursor-pointer" href="/sos">
              <span>بلاغ SOS عاجل</span>
            </Link>
          </div>
        </div>
      </header>

      {/* القسم الرئيسي (Hero Section) */}
      <main className="flex-grow">
        <section className="max-w-6xl mx-auto px-4 md:px-8 py-16 md:py-24 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs text-amber-300 mb-6">
            <Radio className="w-3.5 h-3.5 animate-pulse text-red-500" />
            <span>ربط مباشر وتحديث لحظي مع تيليغرام وغرفة العمليات</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight leading-tight mb-6">
            استجابة أسرع في لحظات <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-amber-500">الأزمات والطوارئ</span>
          </h1>

          <p className="max-w-2xl mx-auto text-base md:text-lg text-slate-400 mb-10 leading-relaxed">
            منصة <strong>ملاذ (AegisGrid)</strong> تمكّن الفرق الميدانية ومراكز التحكم من استقبال بلاغات الاستغاثة مع الإحداثيات الدقيقة، والتسجيل الصوتي المباشر، والفرز التلقائي للخطورة لتوجيه فرق الدعم فوراً.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-bold text-base flex items-center justify-center gap-2.5 shadow-xl shadow-red-600/25 transition cursor-pointer" href="/sos">
              <MapPin className="w-5 h-5" />
              <span>إرسال بلاغ استغاثة (SOS)</span>
              <ArrowLeft className="w-4 h-4 mr-1" />
            </Link>

            <Link className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-base flex items-center justify-center gap-2.5 transition cursor-pointer" href="/command-center">
              <Activity className="w-5 h-5 text-amber-400" />
              <span>الدخول إلى غرفة العمليات</span>
            </Link>
          </div>
        </section>

        {/* قسم الميزات الرئيسية (Features Grid) */}
        <section className="max-w-6xl mx-auto px-4 md:px-8 py-16 border-t border-slate-900">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">قدرات تشغيلية متقدمة لإدارة الأزمات</h2>
            <p className="text-slate-400 text-sm">مصممة خصيصاً للشركات الأمنية، فرق الصيانة، وإدارة العمليات الميدانية</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">تسجيل صوتي وتوجيه فوري</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                إمكانية تسجيل رسائل صوتية حقيقية (Voice Notes) من المبلّغ وإرسالها مباشرة مع بيانات الإحداثيات إلى بوت تيليغرام.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">عمل بدون إنترنت (Offline Sync)</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                حفظ البلاغات محلياً في جهاز المستخدم عند انقطاع الشبكة ومزامنتها وإرسالها تلقائياً بمجرد عودة الاتصال.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Radio className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">خريطة وغرفة عمليات مركزية</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                متابعة البلاغات الحية على خريطة تفاعلية، وتصنيف درجات الخطورة، وإغلاق البلاغات بعد معالجتها بنجاح.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* الفوتر (Footer) */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8 mt-12">
        <div className="max-w-6xl mx-auto px-4 md:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            <span className="text-slate-200 font-semibold">منصة ملاذ (AegisGrid)</span> — نظام الاستجابة الذكية وإدارة العمليات الميدانية
          </div>
          <div className="flex items-center gap-6">
            <Link className="hover:text-white transition" href="/">الرئيسية</Link>
            <Link className="hover:text-white transition" href="/sos">نداء SOS</Link>
            <Link className="hover:text-white transition" href="/command-center">غرفة العمليات</Link>
          </div>
        </div>
      </footer>

    </div>
  );
}
