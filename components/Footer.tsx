import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-slate-900 bg-slate-950/80 backdrop-blur-md py-8 mt-16 text-slate-400">
      <div className="max-w-6xl mx-auto px-4 md:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* معلومات المنصة والشعار */}
        <div className="flex items-center gap-3 text-center md:text-right">
          <div className="w-9 h-9 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
            <span className="font-bold text-sm">م</span>
          </div>
          <div>
            <p className="text-sm font-bold text-slate-200">
              منصة ملاذ <span className="text-red-500 font-normal text-xs">(AegisGrid)</span>
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              نظام الاستجابة الذكية وإدارة العمليات الميدانية والطوارئ
            </p>
          </div>
        </div>

        {/* روابط التنقل السريعة */}
        <div className="flex items-center gap-6 text-xs font-medium">
          <Link href="/" className="hover:text-white transition">الرئيسية</Link>
          <Link href="/sos" className="hover:text-red-400 transition">نداء الاستغاثة (SOS)</Link>
          <Link href="/command-center" className="hover:text-amber-400 transition">غرفة العمليات</Link>
        </div>

        {/* الحقوق */}
        <div className="text-xs text-slate-500 text-center md:text-left">
          جميع الحقوق محفوظة © {new Date().getFullYear()}
        </div>

      </div>
    </footer>
  );
}
