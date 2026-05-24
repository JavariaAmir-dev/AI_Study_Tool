import { ArrowLeft, ArrowRight, BookOpenText, Home, Moon, Pause, Play, RotateCcw, Sun } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api.js";

const SPEEDS = [0.8, 1, 1.2, 1.5];

function splitSentences(text) {
  return String(text || "")
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);
}

function readingText(session) {
  if (!session) return "";
  return [session.simplified_text, session.summary, ...(session.key_points || [])].filter(Boolean).join(" ");
}

export default function GuidedReadingMode() {
  const { id } = useParams();
  const [session, setSession] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [current, setCurrent] = useState(0);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("aldst_guided_dark") === "true");
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [speechAvailable, setSpeechAvailable] = useState(true);
  const [speechError, setSpeechError] = useState("");
  const shouldContinueRef = useRef(false);

  useEffect(() => {
    Promise.all([api.get(`/sessions/${id}`), api.get("/users/preferences")]).then(([sessionRes, prefRes]) => {
      setSession(sessionRes.data);
      setPreferences(prefRes.data);
    });
  }, [id]);

  useEffect(() => {
    localStorage.setItem("aldst_guided_dark", String(darkMode));
  }, [darkMode]);

  const sentences = useMemo(() => splitSentences(readingText(session)), [session]);
  const activeSentence = sentences[Math.min(current, Math.max(sentences.length - 1, 0))] || "";
  const percent = sentences.length ? Math.round(((current + 1) / sentences.length) * 100) : 0;
  const fontSize = Math.max(preferences?.font_size || 20, 20);

  const stopSpeech = useCallback(() => {
    shouldContinueRef.current = false;
    setPlaying(false);
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const goTo = useCallback((nextIndex) => {
    setCurrent(Math.min(Math.max(nextIndex, 0), Math.max(sentences.length - 1, 0)));
  }, [sentences.length]);

  const speakSentence = useCallback((index) => {
    if (!audioEnabled) return;
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      setSpeechAvailable(false);
      setSpeechError("Browser speech is not available. You can still use guided reading.");
      setPlaying(false);
      return;
    }
    const sentence = sentences[index];
    if (!sentence) {
      setPlaying(false);
      shouldContinueRef.current = false;
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(sentence);
    utterance.rate = speed;
    utterance.pitch = 0.95;
    utterance.onend = () => {
      if (!shouldContinueRef.current) return;
      if (index < sentences.length - 1) {
        const nextIndex = index + 1;
        setCurrent(nextIndex);
        window.setTimeout(() => speakSentence(nextIndex), 180);
      } else {
        setPlaying(false);
        shouldContinueRef.current = false;
      }
    };
    utterance.onerror = () => {
      setSpeechError("Audio stopped. Guided reading still works without speech.");
      setPlaying(false);
      shouldContinueRef.current = false;
    };
    window.speechSynthesis.speak(utterance);
  }, [audioEnabled, sentences, speed]);

  const play = useCallback(() => {
    if (!audioEnabled || !sentences.length) return;
    setSpeechError("");
    shouldContinueRef.current = true;
    setPlaying(true);
    speakSentence(current);
  }, [audioEnabled, current, sentences.length, speakSentence]);

  const pause = useCallback(() => {
    stopSpeech();
  }, [stopSpeech]);

  const replay = () => {
    if (!audioEnabled) return;
    setSpeechError("");
    shouldContinueRef.current = true;
    setPlaying(true);
    speakSentence(current);
  };

  const next = useCallback(() => {
    const nextIndex = Math.min(current + 1, sentences.length - 1);
    goTo(nextIndex);
    if (playing && audioEnabled) {
      window.setTimeout(() => speakSentence(nextIndex), 80);
    }
  }, [audioEnabled, current, goTo, playing, sentences.length, speakSentence]);

  const previous = useCallback(() => {
    const nextIndex = Math.max(current - 1, 0);
    goTo(nextIndex);
    if (playing && audioEnabled) {
      window.setTimeout(() => speakSentence(nextIndex), 80);
    }
  }, [audioEnabled, current, goTo, playing, speakSentence]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") previous();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [next, previous]);

  useEffect(() => stopSpeech, [stopSpeech]);

  useEffect(() => {
    if (!audioEnabled) {
      stopSpeech();
    }
  }, [audioEnabled, stopSpeech]);

  if (!session) {
    return <div className="min-h-screen bg-stonewash p-6"><div className="card mx-auto max-w-2xl p-8 text-center">Loading guided reading...</div></div>;
  }

  const shellClass = darkMode ? "bg-[#20231f] text-[#f4efe8]" : "bg-[#f6f1e8] text-ink";
  const panelClass = darkMode ? "border-[#5f6f5c] bg-[#2b3029]" : "border-[#ded8cb] bg-[#fffaf0]";
  const mutedText = darkMode ? "text-stone-300" : "text-stone-700";

  return (
    <div className={`min-h-screen px-4 py-6 transition-colors ${shellClass}`}>
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-5xl flex-col gap-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-extrabold uppercase text-sageDark">Guided Reading Mode</p>
            <h1 className="mt-2 text-2xl font-extrabold leading-tight sm:text-3xl">{session.title}</h1>
            <p className={`mt-2 max-w-2xl text-base font-semibold ${mutedText}`}>Read one sentence at a time with fewer distractions.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/dashboard" className="btn-soft" aria-label="Back to dashboard">
              <Home size={18} />
            </Link>
            <Link to={`/focus/${session.id}`} className="btn-soft">
              <BookOpenText size={18} /> Focus Cards
            </Link>
            <button className="btn-soft" type="button" onClick={() => setDarkMode((value) => !value)} aria-label={darkMode ? "Use light mode" : "Use dark mode"}>
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </header>

        <section className={`rounded-2xl border p-4 shadow-sm sm:p-5 ${panelClass}`}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 flex-1">
              <div className="h-4 overflow-hidden rounded-full bg-[#ece3d4]">
                <div className="h-full rounded-full bg-gradient-to-r from-sageDark to-tide transition-all duration-500" style={{ width: `${percent}%` }} />
              </div>
              <p className="mt-2 text-sm font-extrabold">
                Sentence {sentences.length ? current + 1 : 0} / {sentences.length}
              </p>
            </div>
            <label className="flex w-fit items-center gap-3 rounded-2xl bg-[#eef3ec] px-4 py-3 font-extrabold text-sageDark">
              <input type="checkbox" checked={audioEnabled} onChange={(event) => setAudioEnabled(event.target.checked)} />
              Play with Audio
            </label>
          </div>

          {audioEnabled && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button className="btn-soft !px-4 !py-2 text-sm" type="button" onClick={playing ? pause : play} disabled={!speechAvailable}>
                {playing ? <Pause size={16} /> : <Play size={16} />} {playing ? "Pause" : "Play"}
              </button>
              <button className="btn-soft !px-4 !py-2 text-sm" type="button" onClick={replay} disabled={!speechAvailable}>
                <RotateCcw size={16} /> Replay
              </button>
              <select className="field max-w-32 !py-2 text-sm" value={speed} onChange={(event) => setSpeed(Number(event.target.value))}>
                {SPEEDS.map((value) => <option key={value} value={value}>{value}x</option>)}
              </select>
              {speechError && <p className="font-bold text-[#9b5c56]">{speechError}</p>}
            </div>
          )}
        </section>

        <main className={`flex flex-1 items-center justify-center rounded-2xl border px-5 py-8 shadow-sm sm:px-8 ${panelClass}`} aria-live="polite">
          <p
            key={current}
            className={`guided-sentence mx-auto max-w-3xl text-center font-semibold ${darkMode ? "text-[#f4efe8]" : "text-ink"}`}
            style={{
              fontSize: `${fontSize + 8}px`,
              lineHeight: 1.95,
              fontFamily: preferences?.reading_style === "simple" ? "\"Lexend\", Arial, sans-serif" : "\"Lexend\", Arial, sans-serif",
            }}
          >
            {activeSentence || "No readable sentence was found for this session."}
          </p>
        </main>

        <footer className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button className="btn-soft" type="button" onClick={previous} disabled={current === 0}>
            <ArrowLeft size={18} /> Previous sentence
          </button>
          <button className="btn-primary" type="button" onClick={next} disabled={!sentences.length || current >= sentences.length - 1}>
            Next sentence <ArrowRight size={18} />
          </button>
        </footer>
      </div>
    </div>
  );
}
