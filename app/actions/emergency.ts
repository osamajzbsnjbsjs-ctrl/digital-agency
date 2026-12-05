'use server';

import { createClient } from '@supabase/supabase-js';

const TELEGRAM_BOT_TOKEN =
  process.env.TELEGRAM_BOT_TOKEN?.trim() ||
  '9299279231:AAF8VjauFxAIyIe7-h2G0lKGCUb4CWoYB_Q';

const TELEGRAM_CHAT_ID =
  process.env.TELEGRAM_CHAT_ID?.trim() ||
  process.env.POLICE_CHAT_ID?.trim() ||
  process.env.AMBULANCE_CHAT_ID?.trim() ||
  process.env.FIRE_CHAT_ID?.trim() ||
  '5759255200';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
  'https://placeholder.supabase.co';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || 'public-anon-key';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface EmergencyDispatchInput {
  id?: string | number;
  citizen_name: string;
  phone?: string | null;
  description: string;
  category?: string;
  severity_score?: number;
  latitude: number;
  longitude: number;
  audio_base64?: string | null;
  audio_mime?: string | null;
}

export interface EmergencyDispatchResult {
  success?: boolean;
  dispatched: boolean;
  agency?: string;
  phone_line?: string;
  maps_link?: string;
  telegram_sent?: boolean;
  telegram_detail?: string;
  report?: any;
  error?: string;
}

function chooseAgency(category: string, description: string) {
  const text = `${category || ''} ${description || ''}`.toLowerCase();

  if (['إسعاف', 'إصابة', 'مصاب', 'نزيف', 'طبي'].some((k) => text.includes(k))) {
    return { agency: 'الإسعاف الطبي', phone_line: '112' };
  }

  if (['حريق', 'إطفاء', 'دخان', 'نار', 'انهيار', 'محتجز'].some((k) => text.includes(k))) {
    return { agency: 'الدفاع المدني والإطفاء', phone_line: '110' };
  }

  return { agency: 'الشرطة والطوارئ العامة', phone_line: '155' };
}

function estimateSeverity(category: string, description: string): number {
  const text = `${category || ''} ${description || ''}`.toLowerCase();
  if (['حريق', 'نزيف', 'مصاب', 'انهيار', 'محتجز', 'إسعاف'].some((k) => text.includes(k))) {
    return 9;
  }
  return 6;
}

async function sendDirectTelegram(message: string): Promise<{ ok: boolean; detail: string }> {
  try {
    const res = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: message,
          parse_mode: 'HTML',
        }),
        cache: 'no-store',
      }
    );

    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.ok) {
      return { ok: true, detail: 'تم إرسال الرسالة بنجاح' };
    }
    return { ok: false, detail: data?.description || `HTTP ${res.status}` };
  } catch (err: any) {
    return { ok: false, detail: err?.message || 'تعذر الاتصال بتيليغرام' };
  }
}

async function sendTelegramAudio(
  audioBase64: string,
  mimeType: string,
  caption: string
): Promise<boolean> {
  try {
    const cleanBase64 = audioBase64.includes(',')
      ? audioBase64.split(',')[1]
      : audioBase64;
    const buffer = Buffer.from(cleanBase64, 'base64');
    const ext = mimeType.includes('mp4') ? 'm4a' : 'ogg';
    const blob = new Blob([buffer], { type: mimeType || 'audio/webm' });

    const formData = new FormData();
    formData.append('chat_id', TELEGRAM_CHAT_ID);
    formData.append('voice', blob, `sos-voice.${ext}`);
    formData.append('caption', caption);

    const res = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendVoice`,
      {
        method: 'POST',
        body: formData,
        cache: 'no-store',
      }
    );

    const data = await res.json().catch(() => ({}));
    return Boolean(res.ok && data?.ok);
  } catch {
    return false;
  }
}

export async function dispatchEmergencyToPython(
  payload: EmergencyDispatchInput
): Promise<EmergencyDispatchResult> {
  try {
    const category = payload.category || 'طوارئ عامة';
    const severity = payload.severity_score || estimateSeverity(category, payload.description);
    const agencyInfo = chooseAgency(category, payload.description);
    const mapsLink = `https://maps.google.com/?q=${payload.latitude},${payload.longitude}`;

    const message = [
      `🚨 <b>نداء استغاثة جديد — ملاذ (AegisGrid)</b>`,
      `🏛️ <b>الجهة:</b> ${agencyInfo.agency} (${agencyInfo.phone_line})`,
      `🔥 <b>الخطورة:</b> ${severity}/10`,
      `📌 <b>التصنيف:</b> ${category}`,
      `👤 <b>المبلّغ:</b> ${payload.citizen_name} (${payload.phone || 'بدون رقم'})`,
      `📝 <b>الوصف:</b> ${payload.description || 'بلاغ صوتي مرفق'}`,
      `📍 <b>الموقع:</b> <a href="${mapsLink}">فتح في خرائط جوجل</a>`,
    ].join('\n');

    const telegramResult = await sendDirectTelegram(message);

    if (payload.audio_base64) {
      await sendTelegramAudio(
        payload.audio_base64,
        payload.audio_mime || 'audio/webm',
        `🎙️ تسجيل صوتي من: ${payload.citizen_name}`
      );
    }

    return {
      success: true,
      dispatched: true,
      agency: agencyInfo.agency,
      phone_line: agencyInfo.phone_line,
      maps_link: mapsLink,
      telegram_sent: telegramResult.ok,
      telegram_detail: telegramResult.detail,
    };
  } catch (err: any) {
    return {
      success: false,
      dispatched: false,
      error: err?.message || 'حدث خطأ أثناء توجيه البلاغ',
    };
  }
}

export async function submitEmergencyReport(input: any) {
  try {
    const citizen_name = String(input?.citizen_name || 'مواطن');
    const phone = input?.phone ? String(input.phone) : '';
    const description = String(input?.description || 'بلاغ صوتي مسجل');
    const category = String(input?.category || 'طوارئ عامة');
    const latitude = Number(input?.latitude ?? 40.1885);
    const longitude = Number(input?.longitude ?? 29.067);
    const audio_base64 = input?.audio_base64 || null;
    const audio_mime = input?.audio_mime || null;
    const severity = estimateSeverity(category, description);

    const { data, error } = await supabase
      .from('sos_reports')
      .insert([
        {
          citizen_name,
          phone: phone || null,
          description,
          category,
          severity_score: severity,
          latitude,
          longitude,
          status: 'pending',
        },
      ])
      .select()
      .single();

    const reportObj = error
      ? {
          id: Date.now(),
          citizen_name,
          phone,
          description,
          category,
          severity_score: severity,
          latitude,
          longitude,
          status: 'pending',
        }
      : data;

    const dispatchRes = await dispatchEmergencyToPython({
      id: reportObj?.id,
      citizen_name,
      phone: phone || null,
      description,
      category,
      severity_score: severity,
      latitude,
      longitude,
      audio_base64,
      audio_mime,
    });

    return {
      success: true,
      report: reportObj,
      dispatch: dispatchRes,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'حدث خطأ أثناء إرسال البلاغ',
    };
  }
}
