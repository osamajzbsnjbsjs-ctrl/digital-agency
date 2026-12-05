'use client';
import { useState } from 'react';
import { MessageSquare, Send, X, Bot } from 'lucide-react';

export default function SimpleBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'أهلاً بك! أنا مساعد منصة ملاذ. كيف يمكنني مساعدتك اليوم؟' }
  ]);
  const [input, setInput] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input;
    const newMessages = [...messages, { sender: 'user', text: userMsg }];
    setMessages(newMessages);
    setInput('');

    // الرد الذكي المحلي بدون أي API
    setTimeout(() => {
      let botReply = 'عذراً، لم أفهم سؤالك بدقة. يمكنك استخدام أزرار الاستغاثة (SOS) أو الانتقال لغرفة العمليات.';
      
      const text = userMsg.toLowerCase();
      if (text.includes('مرحبا') || text.includes('السلام') || text.includes('اهلن')) {
        botReply = 'أهلاً بك في منصة ملاذ (AegisGrid). تفضل بطرح استفسارك عن الطوارئ أو البلاغات.';
      } else if (text.includes('sos') || text.includes('بلاغ') || text.includes('استغاثة')) {
        botReply = 'لتقديم بلاغ طارئ فوري، يرجى النقر على زر "بلاغ SOS عاجل" في أعلى الصفحة.';
      } else if (text.includes('العمليات') || text.includes('غرفة')) {
        botReply = 'يمكنك متابعة وتصفية كافة البلاغات الميدانية من خلال صفحة "غرفة العمليات المركزية".';
      } else if (text.includes('رقم') || text.includes('اتصال') || text.includes('مساعدة')) {
        botReply = 'نظام ملاذ مصمم للاستجابة السريعة والربط الفوري. للاستفسارات العامة تواصل مع فريق الدعم الميداني.';
      }

      setMessages(prev => [...prev, { sender: 'bot', text: botReply }]);
    }, 500);
  };

  return (
    <div className="fixed bottom-6 left-6 z-50">
      {/* زر فتح وغلق الشات */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-red-600 hover:bg-red-500 text-white p-4 rounded-full shadow-2xl flex items-center gap-2 transition transform hover:scale-105 cursor-pointer"
        >
          <Bot className="w-6 h-6" />
          <span className="text-sm font-bold hidden sm:inline">اسأل المساعد الذكي</span>
        </button>
    )}
      {/* نافذة الشات */}
      {isOpen && (
        <div className="w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
          
          {/* هيدر الشات */}
          <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="font-bold text-sm">المساعد الآلي (محلي)</span>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* محادثات الشات */}
          <div className="h-72 overflow-y-auto p-4 space-y-3 bg-slate-950/50">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-start' : 'justify-end'}`}>
                <div className={`p-3 rounded-2xl text-xs max-w-[80%] leading-relaxed ${
                  m.sender === 'user' 
                    ? 'bg-red-600 text-white rounded-br-none' 
                    : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700/50'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          {/* خانة الإرسال */}
          <form onSubmit={handleSend} className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اكتب رسالتك هنا..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-red-500"
            />
            <button
              type="submit"
              className="bg-red-600 hover:bg-red-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}
    </div>
  );
}
