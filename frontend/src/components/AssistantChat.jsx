import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Send, X, Sparkles } from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const faq = [
  { match: /service|worship|sunday|culte|dimanche|igikorwa|inteko/i, answerKey: 'servicesNote', links: [['/events', 'events']] },
  { match: /give|donat|offering|don|inkunga|gutanga|paiement|pay/i, answerKey: 'givingNote', links: [['/donate', 'donate'], ['/impact', 'impact']] },
  { match: /contact|phone|email|whatsapp|address|téléphone|uvugana/i, answerKey: 'contactNote', links: [['/contact', 'contact'], ['/prayer-request', 'prayerRequest']] },
  { match: /pray|prayer|prière|gusenga|gusab/i, answerKey: 'Join us in worship, serve through our ministries, support development projects, or send a prayer request. We welcome you.', links: [['/prayer-request', 'prayerRequest']] },
  { match: /sermon|message|preach|prédication|igikaniro/i, answerKey: 'watchSermons', links: [['/sermons', 'sermons']] },
  { match: /project|impact|development|développement|iterambere/i, answerKey: 'transparentImpact', links: [['/impact', 'impact'], ['/projects', 'projects']] },
];

const AssistantChat = () => {
  const { t, lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([{ from: 'bot', text: t('assistantGreeting') }]);
  const [thinking, setThinking] = useState(false);

  const send = async (text) => {
    const q = (text || input).trim();
    if (!q) return;
    setMessages((m) => [...m, { from: 'user', text: q }]);
    setInput('');
    setThinking(true);
    let answer = t('assistantFallback');
    let links = [['/contact', 'contact']];
    try {
      const rule = faq.find((f) => f.match.test(q));
      const { data } = await api.get('/search', { params: { q } });
      const results = data?.items || [];
      if (results.length) {
        answer = results.slice(0, 3).map((r) => `${r.type}: ${r.title}`).join(' · ');
        links = results.slice(0, 3).map((r) => [r.to, r.title]);
      } else if (rule) {
        answer = t(rule.answerKey) || rule.answerKey;
        links = rule.links;
      }
    } catch {
      const rule = faq.find((f) => f.match.test(q));
      if (rule) { answer = t(rule.answerKey) || rule.answerKey; links = rule.links; }
    } finally {
      setMessages((m) => [...m, { from: 'bot', text: answer, links }]);
      setThinking(false);
    }
  };

  const suggestions = [t('serviceTimes'), t('howToGive'), t('contactChurch')];

  return (
    <div className="no-print fixed bottom-5 left-5 z-40">
      {open ? (
        <div className="flex h-[420px] w-[min(360px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-gold/30 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-navy px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-navy"><Bot size={18} /></span>
              <div><p className="font-semibold">{t('assistant')}</p><p className="text-[10px] text-gray-300">{lang.toUpperCase()} · ECPR</p></div>
            </div>
            <button onClick={() => setOpen(false)} aria-label={t('closeAssistant')} className="rounded p-1 hover:bg-white/10"><X size={18} /></button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto bg-ivory/60 p-3 text-sm">
            {messages.map((m, i) => (
              <div key={i} className={`max-w-[90%] rounded-xl px-3 py-2 leading-relaxed ${m.from === 'user' ? 'ml-auto bg-navy text-white' : 'bg-white text-darktext shadow-sm'}`}>
                <p>{m.text}</p>
                {m.links && <div className="mt-2 flex flex-wrap gap-1.5">{m.links.map(([to, label], k) => <Link key={k} to={to} onClick={() => setOpen(false)} className="text-xs font-semibold text-burgundy underline hover:text-navy">{label}</Link>)}</div>}
              </div>
            ))}
            {thinking && <p className="text-xs text-mutedtext">...</p>}
          </div>
          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-1.5 border-t bg-white px-3 py-2">
              {suggestions.map((s) => <button key={s} onClick={() => send(s)} className="rounded-full border border-gold/40 bg-ivory px-2.5 py-1 text-[11px] text-navy hover:bg-gold/20">{s}</button>)}
            </div>
          )}
          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 border-t bg-white p-2.5">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('askQuestion')} className="input flex-1 py-2 text-sm" />
            <button type="submit" disabled={thinking} aria-label="Send" className="btn-primary px-3 py-2"><Send size={16} /></button>
          </form>
        </div>
      ) : (
        <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-full bg-navy px-4 py-3 text-sm font-semibold text-white shadow-xl transition hover:scale-105 hover:bg-[#1d2f57]" aria-label={t('assistant')}>
          <Sparkles size={18} className="text-gold" /> <span className="hidden sm:inline">{t('assistant')}</span>
        </button>
      )}
    </div>
  );
};

export default AssistantChat;
