import React from 'react';
import { Keyboard, Smartphone, Globe, ShieldCheck } from 'lucide-react';

export const GuideView: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131823] p-6">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
          Keyboard Hero qo‘llanmasi
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Ushbu o‘yin to‘liq brauzeringizda ishlaydi va hech qanday tashqi serverga bog‘lanmaydi.
          Barcha natijalar, shaxsiy rekordlar va sozlamalar qurilmangiz xotirasida saqlanadi.
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d111a] p-4">
            <div className="flex items-center gap-2 font-display font-semibold text-slate-900 dark:text-slate-100">
              <Keyboard className="h-4 w-4 text-amber-500" />
              <span>O‘n barmoq texnikasi</span>
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Chap qo‘l barmoqlarini <strong>A S D F</strong>, o‘ng qo‘l barmoqlarini esa{' '}
              <strong>J K L ;</strong> tugmalariga joylashtiring. <strong>F</strong> va{' '}
              <strong>J</strong> tugmalaridagi kichik bo‘rtiq chiziqlar ko‘rmasdan joy topishga yordam beradi.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d111a] p-4">
            <div className="flex items-center gap-2 font-display font-semibold text-slate-900 dark:text-slate-100">
              <Globe className="h-4 w-4 text-amber-500" />
              <span>O‘zbekcha o‘ va g‘ belgilari</span>
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              O‘zbek lotin alifbosidagi <strong>o‘</strong>, <strong>g‘</strong> va tutuq belgisi (
              <strong>’</strong>) ni yozishda oddiy apostrof (<strong>&apos;</strong>),{' '}
              <strong>‘</strong> yoki o‘zbekcha tizim klaviaturasidan foydalanishingiz mumkin — tizim
              barchasini to‘g‘ri qabul qiladi.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d111a] p-4">
            <div className="flex items-center gap-2 font-display font-semibold text-slate-900 dark:text-slate-100">
              <Smartphone className="h-4 w-4 text-amber-500" />
              <span>Telefon va kompyuterda foydalanish</span>
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Kompyuterda darhol jismoniy klaviaturada yozishni boshlang. Telefonda yozish maydoniga
              bosing: virtual klaviatura ochilganda ham matn va statistika ekranning yuqori qismida
              aniq ko‘rinib turadi.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d111a] p-4">
            <div className="flex items-center gap-2 font-display font-semibold text-slate-900 dark:text-slate-100">
              <ShieldCheck className="h-4 w-4 text-amber-500" />
              <span>Hisoblash qoidalari</span>
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>WPM</strong> (Words Per Minute) har 5 ta to‘g‘ri kiritilgan belgi 1 so‘z
              sifatida hisoblanadi. <strong>CPM</strong> daqiqasiga to‘g‘ri belgilar sonini
              ko‘rsatadi. Mobil va kompyuter uchun bir xil aniq formula qo‘llaniladi.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
