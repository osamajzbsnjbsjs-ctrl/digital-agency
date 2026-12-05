'use client';

import React, { useState, useEffect, useRef } from 'react';
import { submitEmergencyReport } from '@/app/actions/emergency';
import {
  AlertTriangle,
  MapPin,
  ShieldAlert,
  CheckCircle2,
  Loader2,
  Navigation,
  Mic,
  MicOff,
  Wifi,
  WifiOff,
  RefreshCw,
} from 'lucide-react';
import Link from 'next/link';

interface EmergencyReportResult {
  id: string | number;
  citizen_name: string;
  phone?: string | null;
  description: string;
  category: string;
  severity_score: number;
  latitude: number;
  longitude: number;
  status: string;
  ai_summary?: string;
}

interface OfflineReportItem {
  id: string;
  citizen_name: string;
  phone: string;
  description: string;
  latitude: number;
  longitude: number;
  createdAt: string;
}

const OFFLINE_STORAGE_KEY = 'aegisgrid_offline_reports_v1';

export default function SosPage() {
  const [citizenName, setCitizenName] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locStatus, setLocStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const [submitting, setSubmitting] = useState(false);
  const [resultData, setResultData] = useState<EmergencyReportResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  // حالة الميكروفون وتحويل الصوت لنص
  const [isRecording, setIsRecording] = useState(false);
  const [micSupported, setMicSupported] = useState(true);
  const recognitionRef = useRef<any>(null);

  // حالة الاتصال بالإنترنت والبلاغات المحفوظة محلياً
  const [isOnline, setIsOnline] = useState(true);
  const [offlineQueue, setOfflineQueue] = useState<OfflineReportItem[]>([]);
  const [syncingOffline, setSyncingOffline] = useState(false);

  useEffect(() => {
    setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);

    try {
      const saved = localStorage.getItem(OFFLINE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setOfflineQueue(parsed);
      }
    } catch {
      // تجاهل أخطاء التخزين المحلي
    }

    const SpeechRecognition =
      typeof window !== 'undefined'
        ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        : null;

    if (!SpeechRecognition) {
      setMicSupported(false);
    } else {
      const recognition = new SpeechRecognition();
      recognition.lang = 'ar-SA';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + ' ';
          }
        }
        if (finalTranscript.trim()) {
          setDescription((prev) => `${prev ? prev.trim() + ' ' : ''}${finalTranscript.trim()}`);
        }
      };

      recognition.onerror = () => {
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  // مزامنة البلاغات المحفوظة تلقائياً عند عودة الإنترنت
  const syncOfflineReports = async () => {
    let currentQueue: OfflineReportItem[] = [];
    try {
      const raw = localStorage.getItem(OFFLINE_STORAGE_KEY);
      currentQueue = raw ? JSON.parse(raw) : [];
    } catch {
      currentQueue = [];
    }

    if (!Array.isArray(currentQueue) || currentQueue.length === 0) return;

    setSyncingOffline(true);
    const remaining: OfflineReportItem[] = [];
    let syncedCount = 0;

    for (const item of currentQueue) {
      try {
        const res = await submitEmergencyReport({
          citizen_name: item.citizen_name,
          phone: item.phone,
          description: item.description,
          latitude: item.latitude,
          longitude: item.longitude,
        });

        if (res.success) {
          syncedCount++;
          if ('report' in res && res.report) {
            setResultData(res.report);
          }
        } else {
          remaining.push(item);
        }
      } catch {
        remaining.push(item);
      }
    }

    localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(remaining));
    setOfflineQueue(remaining);
    setSyncingOffline(false);

    if (syncedCount > 0) {
      setInfoMsg(`تمت مزامنة وإرسال ${syncedCount} بلاغ محفوظ تلقائياً بعد عودة الإنترنت.`);
    }
  };

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      syncOfflineReports();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (navigator.onLine) {
      syncOfflineReports();
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      setCoords({ lat: 40.1885, lng: 29.0670 });
      setLocStatus('fallback');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
        setLocStatus('ready');
      },
      () => {
        setCoords({ lat: 40.1885, lng: 29.0670 });
        setLocStatus('fallback');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  const toggleMicrophone = () => {
    if (!recognitionRef.current) {
      setErrorMsg('متصفحك الحالي لا يدعم الإملاء الصوتي. جرّب متصفح Chrome أو Edge.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setErrorMsg('');
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch {
        setIsRecording(false);
      }
    }
  };

  const saveReportOffline = (item: OfflineReportItem) => {
    const updated = [...offlineQueue, item];
    setOfflineQueue(updated);
    try {
      localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // تجاهل أخطاء التخزين
    }
    setDescription('');
    setInfoMsg(
      'تم حفظ البلاغ في جهازك لعدم توفر الإنترنت، وسيُرسل تلقائياً لغرفة العمليات وتيليغرام فور عودة الاتصال.'
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setResultData(null);

    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }

    if (!citizenName.trim() || !description.trim()) {
      setErrorMsg('يرجى إدخال الاسم ووصف الحالة الطارئة.');
      return;
    }

    const activeCoords = coords || { lat: 40.1885, lng: 29.0670 };

    // الحفظ المحلي المباشر في حال انقطاع الإنترنت
    if (!navigator.onLine) {
      saveReportOffline({
        id: String(Date.now()),
        citizen_name: citizenName.trim(),
        phone: phone.trim(),
        description: description.trim(),
        latitude: activeCoords.lat,
        longitude: activeCoords.lng,
        createdAt: new Date().toISOString(),
      });
      return;
    }

    setSubmitting(true);

    try {
      const res = await submitEmergencyReport({
        citizen_name: citizenName.trim(),
        phone: phone.trim(),
        description: description.trim(),
        latitude: activeCoords.lat,
        longitude: activeCoords.lng,
      });

      setSubmitting(false);

      if (res.success && 'report' in res && res.report) {
        setResultData(res.report);
        setDescription('');
      } else {
        setErrorMsg(res.error || 'فشل إرسال البلاغ.');
      }
    } catch {
      setSubmitting(false);
      // حفظ احتياطي محلي إذا انقطع الاتصال أثناء الإرسال
      saveReportOffline({
        id: String(Date.now()),
        citizen_name: citizenName.trim(),
        phone: phone.trim(),
        description: description.trim(),
        latitude: activeCoords.lat,
        longitude: activeCoords.lng,
        createdAt: new Date().toISOString(),
      });
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-4 md:p-8">
      <div className="max-w-2xl w-full mx-auto">
        <div className="flex items-center justify-between mb-6 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-400">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">بوابة نداء الاستغاثة الذكي (SOS)</h1>
              <p className="text-sm text-slate-400">تحليل فوري بالذكاء الاصطناعي وتوجيه مباشر لغرفة العمليات</p>
            </div>
          </div>
          <Link
            href="/command-center"
            className="text-xs md:text-sm px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-400 transition"
          >
            غرفة العمليات ←
          </Link>
        </div>

        {/* شريط حالة الشبكة والموقع */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-slate-300">
              <Navigation className="w-4 h-4 text-emerald-400" />
              <span>الموقع (GPS):</span>
            </div>
            {locStatus === 'loading' && (
              <span className="text-amber-400 flex items-center gap-1.5 text-xs">
                <Loader2 className="w-4 h-4 animate-spin" /> جاري التحديد...
              </span>
            )}
            {locStatus === 'ready' && coords && (
              <span className="text-emerald-400 font-mono text-xs">
                {coords.lat}, {coords.lng}
              </span>
            )}
            {locStatus === 'fallback' && coords && (
              <span className="text-slate-400 font-mono text-xs">
                افتراضي ({coords.lat}, {coords.lng})
              </span>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-slate-300">
              {isOnline ? (
                <Wifi className="w-4 h-4 text-emerald-400" />
              ) : (
                <WifiOff className="w-4 h-4 text-amber-400" />
              )}
              <span>حالة الاتصال:</span>
            </div>
            {isOnline ? (
              <span className="text-emerald-400 text-xs font-medium">متصل بالشبكة</span>
            ) : (
              <span className="text-amber-400 text-xs font-medium">وضع عدم الاتصال (حفظ محلي)</span>
            )}
          </div>
        </div>

        {/* تنبيه وجود بلاغات محفوظة بانتظار المزامنة */}
        {offlineQueue.length > 0 && (
          <div className="mb-5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 flex items-center justify-between gap-3 text-sm text-amber-200">
            <span>
              يوجد <strong>{offlineQueue.length}</strong> بلاغ محفوظ على جهازك بانتظار الإرسال عند توفر الإنترنت.
            </span>
            {isOnline && (
              <button
                type="button"
                onClick={syncOfflineReports}
                disabled={syncingOffline}
                className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 hover:bg-amber-400 transition cursor-pointer shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingOffline ? 'animate-spin' : ''}`} />
                <span>{syncingOffline ? 'جاري الإرسال...' : 'إرسال الآن'}</span>
              </button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">الاسم الكامل *</label>
            <input
              type="text"
              value={citizenName}
              onChange={(e) => setCitizenName(e.target.value)}
              placeholder="مثال: سارة العلي"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">رقم الهاتف (اختياري)</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="مثال: 0555987654"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-red-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-slate-300">وصف الحالة الطارئة بدقة *</label>
              <button
                type="button"
                onClick={toggleMicrophone}
                disabled={!micSupported}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  isRecording
                    ? 'bg-red-600 text-white animate-pulse'
                    : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700'
                } disabled:opacity-40`}
              >
                {isRecording ? (
                  <>
                    <MicOff className="w-3.5 h-3.5" />
                    <span>إيقاف التسجيل الصوتي</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5" />
                    <span>تحدث بالميكروفون</span>
                  </>
                )}
              </button>
            </div>

            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="اشرح ما يحدث الآن كتابةً أو اضغط على زر الميكروفون للتحدث..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-red-500"
            />
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-amber-400" />
              <span>{infoMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white font-bold text-base flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>جاري تحليل البلاغ بالذكاء الاصطناعي وإرساله...</span>
              </>
            ) : (
              <>
                <MapPin className="w-5 h-5" />
                <span>{isOnline ? 'إرسال نداء استغاثة عاجل (SOS)' : 'حفظ البلاغ لإرساله فور عودة الإنترنت'}</span>
              </>
            )}
          </button>
        </form>

        {resultData && (
          <div className="mt-6 p-5 rounded-2xl bg-emerald-950/30 border border-emerald-500/40 space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <CheckCircle2 className="w-5 h-5" />
              <span>تم استلام البلاغ وتصنيفه وإرساله إلى غرفة العمليات!</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm pt-1">
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400 block text-xs">درجة الخطورة (AI)</span>
                <span className="text-xl font-bold text-red-400">{resultData.severity_score} / 10</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400 block text-xs">التصنيف التلقائي</span>
                <span className="text-lg font-bold text-amber-300">{resultData.category}</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-sm">
              <span className="text-slate-400 block text-xs mb-1">ملخص غرفة العمليات:</span>
              <p className="text-slate-200">{resultData.ai_summary || resultData.description}</p>
            </div>
          </div>
        )}
      </div>

      {/* فوتر احترافي */}
      <footer className="max-w-2xl w-full mx-auto mt-10 pt-5 border-t border-slate-800/80 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div>
          <span className="text-slate-200 font-semibold">منصة ملاذ (AegisGrid)</span> — نظام الاستجابة الذكية وإدارة العمليات الميدانية
        </div>
        <div className="flex items-center gap-4">
          <Link href="/" className="hover:text-white transition">الرئيسية</Link>
          <Link href="/sos" className="hover:text-white transition">نداء SOS</Link>
          <Link href="/command-center" className="hover:text-white transition">غرفة العمليات</Link>
        </div>
      </footer>
    </div>
  );
}
