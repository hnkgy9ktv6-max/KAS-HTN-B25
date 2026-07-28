import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QrCode, X, Download, Copy, Check } from 'lucide-react';
import { useToast } from '../context/ToastContext';

interface QRISModalProps {
  isOpen: boolean;
  onClose: () => void;
  qrisUrl?: string;
  monthlyFee?: number;
  classNameTitle?: string;
}

export const QRISModal: React.FC<QRISModalProps> = ({
  isOpen,
  onClose,
  qrisUrl,
  monthlyFee = 20000,
  classNameTitle = 'KAS HTN B25'
}) => {
  const { success } = useToast();
  const [copied, setCopied] = React.useState(false);

  const formattedFee = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(monthlyFee);

  const handleCopyFee = () => {
    navigator.clipboard.writeText(monthlyFee.toString());
    setCopied(true);
    success('Nominal Rp ' + monthlyFee.toLocaleString('id-ID') + ' telah disalin!');
    setTimeout(() => setCopied(false), 2000);
  };

  const defaultQrisPlaceholder =
    qrisUrl ||
    'https://images.unsplash.com/photo-1628155930542-3c7a64e2c833?auto=format&fit=crop&q=80&w=400';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 15 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-sm bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 p-6 overflow-hidden relative text-center"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 text-xs font-bold rounded-full mb-3">
              <QrCode className="w-3.5 h-3.5" />
              <span>QRIS PEMBAYARAN KAS</span>
            </div>

            <h3 className="text-xl font-black text-stone-900 dark:text-stone-100">{classNameTitle}</h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Scan QRIS di bawah menggunakan GoPay, OVO, Dana, ShopeePay, atau Mobile Banking
            </p>

            {/* QR Code Container */}
            <div className="my-5 p-4 bg-white rounded-2xl border-2 border-[#800020]/20 shadow-inner inline-block relative group">
              <img
                src={defaultQrisPlaceholder}
                alt="QRIS Pembayaran Kas"
                className="w-56 h-56 object-contain rounded-xl mx-auto"
              />
              <div className="text-[10px] text-stone-400 mt-2 font-mono uppercase tracking-widest">
                NMS: ID102384758930
              </div>
            </div>

            {/* Nominal Box */}
            <div className="bg-stone-50 dark:bg-stone-800/80 rounded-2xl p-3.5 flex items-center justify-between border border-stone-200/80 dark:border-stone-700 mb-4">
              <div className="text-left">
                <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block">
                  Iuran Kas Bulanan
                </span>
                <span className="text-lg font-extrabold text-[#800020] dark:text-amber-400">
                  {formattedFee}
                </span>
              </div>
              <button
                onClick={handleCopyFee}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-stone-700 text-stone-700 dark:text-stone-200 border border-stone-200 dark:border-stone-600 shadow-xs hover:bg-stone-100 transition-all"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>

            <p className="text-[11px] text-stone-400 dark:text-stone-500 italic">
              Setelah melakukan pembayaran, konfirmasikan ke Bendahara agar dicatat.
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
