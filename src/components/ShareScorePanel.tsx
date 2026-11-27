import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Share2, Copy, Check, Download, X, ExternalLink, Sparkles } from 'lucide-react';
import {
  SharePayload,
  buildShareMessage,
  buildSocialShareLinks,
  generateShareCardImage
} from '../utils/shareCard.ts';
import { sound } from '../utils/sound.ts';

interface ShareScorePanelProps {
  payload: SharePayload;
  compact?: boolean;
}

export function ShareScorePanel({ payload, compact = false }: ShareScorePanelProps) {
  const [copiedType, setCopiedType] = useState<'none' | 'text' | 'caption'>('none');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [igModalOpen, setIgModalOpen] = useState(false);
  const [igCardUrl, setIgCardUrl] = useState<string>('');
  const [igCardFile, setIgCardFile] = useState<File | null>(null);
  const [generatingCard, setGeneratingCard] = useState(false);

  const socialLinks = buildSocialShareLinks(payload);
  const shareMessage = buildShareMessage(payload);

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const copyToClipboard = async (text: string, type: 'text' | 'caption') => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      sound.playPop();
      setCopiedType(type);
      showToast(type === 'caption' ? 'Instagram caption copied!' : 'Result copied! Ready to paste.');
      setTimeout(() => setCopiedType('none'), 2200);
    } catch {
      showToast('Could not copy automatically — select & copy manually.');
    }
  };

  const handleOpenInstagramShare = async () => {
    sound.playPop();
    setGeneratingCard(true);
    try {
      const { dataUrl, file } = await generateShareCardImage(payload);
      setIgCardUrl(dataUrl);
      setIgCardFile(file);
      setIgModalOpen(true);
    } catch (err) {
      console.error('Error generating Instagram card:', err);
      showToast('Could not generate story card.');
    } finally {
      setGeneratingCard(false);
    }
  };

  const handleNativeShare = async (includeImageFile: boolean = false) => {
    sound.playPop();
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        if (
          includeImageFile &&
          igCardFile &&
          typeof navigator.canShare === 'function' &&
          navigator.canShare({ files: [igCardFile] })
        ) {
          await navigator.share({
            title: shareMessage.title,
            text: shareMessage.instagramCaption,
            files: [igCardFile]
          });
          showToast('Shared via your device apps!');
          return;
        }

        await navigator.share({
          title: shareMessage.title,
          text: shareMessage.text,
          url: shareMessage.url
        });
        showToast('Shared successfully!');
        return;
      }

      // Fallback when Web Share API is unavailable (desktop browsers)
      await copyToClipboard(shareMessage.text, 'text');
    } catch (err) {
      // Ignore user cancelling the native share sheet
      if (err instanceof Error && err.name === 'AbortError') return;
      await copyToClipboard(shareMessage.text, 'text');
    }
  };

  const handleDownloadCard = () => {
    if (!igCardUrl) return;
    sound.playPop();
    const link = document.createElement('a');
    link.href = igCardUrl;
    link.download = `brain-vs-banana-${payload.mode === 'daily' ? 'daily' : 'result'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Story card downloaded! Post it on Instagram Stories.');
  };

  return (
    <div
      className={`w-full rounded-2xl border-2 border-amber-200 bg-amber-50/70 ${
        compact ? 'p-3.5' : 'p-4'
      } text-center`}
      id="share-score-panel"
    >
      <div className="flex items-center justify-center gap-1.5 text-xs sm:text-sm font-black text-amber-900 uppercase tracking-wider mb-3">
        <Share2 className="w-4 h-4 text-amber-600" />
        <span>Share Your Score</span>
      </div>

      {/* Primary Social Apps Row: WhatsApp & Instagram */}
      <div className="grid grid-cols-2 gap-2.5 mb-2.5">
        {/* WhatsApp Direct Share Link */}
        <a
          id="share-whatsapp-btn"
          href={socialLinks.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => sound.playPop()}
          className="py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-black text-sm border-2 border-[#16a34a]/50 shadow-[0_4px_0_#15803d] active:shadow-[0_1px_0_#15803d] active:translate-y-0.5 flex items-center justify-center gap-2 transition-all"
        >
          <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12.031 2C6.506 2 2.012 6.494 2.012 12.019c0 1.766.461 3.49 1.337 5.01L2 22l5.107-1.339a9.973 9.973 0 0 0 4.924 1.298h.004c5.524 0 10.018-4.494 10.018-10.019A9.956 9.956 0 0 0 19.12 4.928 9.956 9.956 0 0 0 12.031 2zm5.887 14.167c-.249.701-1.456 1.34-2.016 1.425-.519.078-1.193.11-1.924-.122-.445-.141-1.016-.332-1.747-.649-3.073-1.331-5.08-4.432-5.233-4.636-.153-.204-1.248-1.66-1.248-3.167 0-1.506.79-2.248 1.07-2.554.28-.307.612-.383.816-.383.204 0 .408.002.587.011.189.009.442-.072.691.528.255.612.867 2.118.943 2.271.076.153.128.332.025.536-.102.204-.153.332-.306.51-.153.179-.322.399-.46.536-.153.153-.312.319-.134.626.178.306.794 1.31 1.704 2.121 1.171 1.044 2.159 1.368 2.465 1.521.306.153.485.128.663-.076.179-.204.765-.893.969-1.2.204-.306.408-.255.689-.153.28.102 1.785.842 2.091.995.306.153.51.23.587.357.076.128.076.741-.173 1.442z" />
          </svg>
          <span>WhatsApp</span>
        </a>

        {/* Instagram Story Card Generator & Share */}
        <button
          id="share-instagram-btn"
          type="button"
          onClick={handleOpenInstagramShare}
          disabled={generatingCard}
          className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#f58529] via-[#dd2a7b] to-[#8134af] hover:brightness-110 text-white font-black text-sm border-2 border-[#c026d3]/40 shadow-[0_4px_0_#9d174d] active:shadow-[0_1px_0_#9d174d] active:translate-y-0.5 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
        >
          <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
          </svg>
          <span>{generatingCard ? 'Creating...' : 'Instagram'}</span>
        </button>
      </div>

      {/* Secondary Share Row: X, Telegram, More Apps, Copy */}
      <div className="grid grid-cols-4 gap-2">
        <a
          id="share-twitter-btn"
          href={socialLinks.twitter}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => sound.playPop()}
          className="py-2 px-2 rounded-xl bg-gray-900 hover:bg-black text-white font-bold text-xs flex items-center justify-center gap-1 transition-all shadow-xs"
          title="Share on X / Twitter"
        >
          <span>𝕏</span>
          <span className="hidden sm:inline">Post</span>
        </a>

        <a
          id="share-telegram-btn"
          href={socialLinks.telegram}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => sound.playPop()}
          className="py-2 px-2 rounded-xl bg-[#229ED9] hover:bg-[#1c8cc2] text-white font-bold text-xs flex items-center justify-center gap-1 transition-all shadow-xs"
          title="Share on Telegram"
        >
          <span>✈️</span>
          <span className="hidden sm:inline">Telegram</span>
        </a>

        <button
          id="share-native-btn"
          type="button"
          onClick={() => handleNativeShare(false)}
          className="py-2 px-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center gap-1 transition-all shadow-xs cursor-pointer"
          title="Share via other apps"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">More</span>
        </button>

        <button
          id="share-copy-btn"
          type="button"
          onClick={() => copyToClipboard(shareMessage.text, 'text')}
          className="py-2 px-2 rounded-xl bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs flex items-center justify-center gap-1 transition-all shadow-xs cursor-pointer"
          title="Copy score text"
        >
          {copiedType === 'text' ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline text-emerald-700">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Inline Toast Feedback */}
      <AnimatePresence>
        {statusMessage && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="mt-2.5 text-xs font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5 inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>{statusMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instagram Story Card Preview Modal */}
      <AnimatePresence>
        {igModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setIgModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-white rounded-3xl p-5 border-4 border-pink-400 shadow-2xl text-center relative"
              id="instagram-share-modal"
            >
              <button
                type="button"
                onClick={() => setIgModalOpen(false)}
                aria-label="Close Instagram share modal"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-base font-black text-gray-900 mb-1 flex items-center justify-center gap-1.5">
                <span>📸</span>
                <span>Instagram Story Card Ready!</span>
              </div>
              <p className="text-xs font-semibold text-gray-500 mb-3">
                Save your custom card or share it straight to Instagram Stories & Reels.
              </p>

              {igCardUrl && (
                <div className="mx-auto w-56 sm:w-60 rounded-2xl overflow-hidden border-3 border-amber-300 shadow-md mb-4 bg-amber-50">
                  <img
                    src={igCardUrl}
                    alt="Brain vs Banana Instagram Story Card"
                    className="w-full h-auto block"
                  />
                </div>
              )}

              <div className="flex flex-col gap-2">
                {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                  <button
                    type="button"
                    onClick={() => handleNativeShare(true)}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white font-black text-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Share Card to Instagram / Apps</span>
                  </button>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadCard}
                    className="py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs border-2 border-amber-500/40 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Save PNG</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => copyToClipboard(shareMessage.instagramCaption, 'caption')}
                    className="py-2.5 px-3 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-900 font-black text-xs border-2 border-pink-200 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedType === 'caption' ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span className="text-emerald-700">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Caption</span>
                      </>
                    )}
                  </button>
                </div>

                <a
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sound.playPop()}
                  className="w-full py-2.5 px-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Instagram</span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
