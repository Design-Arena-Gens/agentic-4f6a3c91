/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type VoiceOption = SpeechSynthesisVoice & { id: string };

const DEFAULT_TEXT =
  "Halo! Selamat datang di TTS Studio. Ubah teks ini dan tekan tombol Speak untuk mendengarkan.";

const RATE_RANGE = { min: 0.5, max: 1.5 };
const PITCH_RANGE = { min: 0.5, max: 1.5 };

export default function HomePage() {
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>("");
  const [text, setText] = useState(DEFAULT_TEXT);
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const supportsSpeechSynthesis = typeof window !== "undefined" && "speechSynthesis" in window;

  const hydrateVoices = useCallback(() => {
    if (!supportsSpeechSynthesis) return;
    const synthVoices = window.speechSynthesis.getVoices();
    const prepared = synthVoices.map((voice, idx) => ({
      ...voice,
      id: `${voice.lang}-${voice.name}-${idx}`
    }));
    setVoices(prepared);
    if (prepared.length > 0) {
      setSelectedVoiceId((prev) => (prev ? prev : prepared[0].id));
    }
  }, [supportsSpeechSynthesis]);

  useEffect(() => {
    if (!supportsSpeechSynthesis) return;
    hydrateVoices();
    window.speechSynthesis.onvoiceschanged = hydrateVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [hydrateVoices, supportsSpeechSynthesis]);

  const selectedVoice = useMemo(() => voices.find((voice) => voice.id === selectedVoiceId) ?? null, [
    voices,
    selectedVoiceId
  ]);

  const cancelPlayback = useCallback(() => {
    if (!supportsSpeechSynthesis) return;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setIsSpeaking(false);
    setIsPaused(false);
  }, [supportsSpeechSynthesis]);

  const speak = useCallback(() => {
    if (!supportsSpeechSynthesis || !text.trim()) return;
    cancelPlayback();
    const utterance = new SpeechSynthesisUtterance(text);
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    utterance.rate = rate;
    utterance.pitch = pitch;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
      utteranceRef.current = null;
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
      utteranceRef.current = null;
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [supportsSpeechSynthesis, text, selectedVoice, rate, pitch, cancelPlayback]);

  const togglePause = useCallback(() => {
    if (!supportsSpeechSynthesis) return;
    if (!isSpeaking) {
      speak();
      return;
    }
    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, [supportsSpeechSynthesis, isSpeaking, isPaused, speak]);

  useEffect(() => () => cancelPlayback(), [cancelPlayback]);

  return (
    <main className="min-h-screen flex flex-col items-center px-6 py-12 gap-10">
      <header className="max-w-3xl text-center space-y-4">
        <h1 className="text-4xl font-semibold">TTS Studio</h1>
        <p className="text-slate-300">
          Eksperimen dengan teks, memilih suara, dan menyesuaikan kecepatan serta pitch untuk menghasilkan audio
          text-to-speech langsung di browser Anda.
        </p>
      </header>

      {!supportsSpeechSynthesis ? (
        <section className="max-w-2xl w-full rounded-xl border border-rose-500/40 bg-rose-500/10 px-6 py-5 text-rose-50">
          <h2 className="text-xl font-semibold mb-2">Browser tidak mendukung TTS</h2>
          <p>
            Fitur Speech Synthesis API tidak tersedia pada perangkat ini. Silakan gunakan browser modern seperti Chrome,
            Edge, atau Safari.
          </p>
        </section>
      ) : (
        <section className="max-w-4xl w-full grid gap-8">
          <div className="grid gap-3">
            <label className="text-sm uppercase tracking-wide text-slate-400">Teks untuk Dibaca</label>
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={6}
              className="w-full rounded-xl bg-slate-900/80 border border-slate-700/60 px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              placeholder="Tulis teks di sini..."
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="grid gap-3">
              <label className="text-sm uppercase tracking-wide text-slate-400">Suara</label>
              <select
                value={selectedVoiceId}
                onChange={(event) => setSelectedVoiceId(event.target.value)}
                className="rounded-xl bg-slate-900/80 border border-slate-700/60 px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {voices.map((voice) => (
                  <option key={voice.id} value={voice.id}>
                    {voice.name} · {voice.lang}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3">
              <label className="text-sm uppercase tracking-wide text-slate-400">Kecepatan ({rate.toFixed(2)}x)</label>
              <input
                type="range"
                min={RATE_RANGE.min}
                max={RATE_RANGE.max}
                step={0.05}
                value={rate}
                onChange={(event) => setRate(Number(event.target.value))}
                className="accent-sky-500"
              />
            </div>

            <div className="grid gap-3">
              <label className="text-sm uppercase tracking-wide text-slate-400">Pitch ({pitch.toFixed(2)})</label>
              <input
                type="range"
                min={PITCH_RANGE.min}
                max={PITCH_RANGE.max}
                step={0.05}
                value={pitch}
                onChange={(event) => setPitch(Number(event.target.value))}
                className="accent-sky-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={speak}
              className="rounded-full bg-sky-500 px-6 py-3 font-semibold text-slate-950 hover:bg-sky-400 transition"
            >
              Speak
            </button>
            <button
              onClick={togglePause}
              className="rounded-full bg-slate-800 px-6 py-3 font-semibold text-slate-100 hover:bg-slate-700 transition"
            >
              {isPaused ? "Resume" : isSpeaking ? "Pause" : "Play/Pause"}
            </button>
            <button
              onClick={cancelPlayback}
              className="rounded-full bg-rose-500 px-6 py-3 font-semibold text-slate-900 hover:bg-rose-400 transition"
            >
              Stop
            </button>
          </div>
        </section>
      )}

      <footer className="text-sm text-slate-500">
        Dibuat dengan Speech Synthesis API yang berjalan sepenuhnya di sisi klien.
      </footer>
    </main>
  );
}
