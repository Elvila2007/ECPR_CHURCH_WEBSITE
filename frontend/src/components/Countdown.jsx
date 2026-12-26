import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

const Countdown = ({ target, label }) => {
  const { t } = useLanguage();
  const [left, setLeft] = useState(null);

  useEffect(() => {
    if (!target) return;
    const update = () => {
      const diff = new Date(target).getTime() - Date.now();
      if (diff <= 0) { setLeft(null); return; }
      setLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff / 3600000) % 24),
        minutes: Math.floor((diff / 60000) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [target]);

  if (!left) return null;
  const units = [
    [left.days, t('countdownDays')], [left.hours, t('countdownHours')],
    [left.minutes, t('countdownMinutes')], [left.seconds, t('countdownSeconds')],
  ];
  return (
    <div className="inline-flex flex-col items-center gap-2">
      {label && <p className="text-xs font-bold uppercase tracking-widest text-gold">{label}</p>}
      <div className="flex gap-2">
        {units.map(([val, name]) => (
          <div key={name} className="min-w-[62px] rounded-lg border border-gold/30 bg-white/10 px-2 py-2 text-center backdrop-blur">
            <p className="font-serif text-2xl font-bold text-white">{String(val).padStart(2, '0')}</p>
            <p className="text-[10px] uppercase tracking-wide text-gold">{name}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Countdown;
