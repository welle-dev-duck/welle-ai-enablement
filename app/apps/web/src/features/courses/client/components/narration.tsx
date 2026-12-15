"use client";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  AudioLines,
  SkipBack,
  SkipForward,
  Maximize,
  Minimize,
  ChevronDown,
} from "lucide-react";
import { createPortal } from "react-dom";
import { FontTools } from "./lecture";
import { useT } from "@/i18n/use-t";
import {
  PlaybackDtoSchema,
  SavePlaybackDtoSchema,
} from "@/generated/api.schemas";
import { apiJson } from "@/lib/api-client";
import type { ApiSchema } from "@/lib/api.types";

function sentenceAt(times: number[], ms: number) {
  return Math.max(
    0,
    Math.min(
      times.length - 2,
      times.findLastIndex((t) => t <= ms),
    ),
  );
}
function display(ms: number) {
  return (
    Math.floor(ms / 60000) +
    ":" +
    String(Math.floor(ms / 1000) % 60).padStart(2, "0")
  );
}

export function Narration({
  course,
  lesson,
  startAtTop,
  onSentence,
  follow,
  onFollow,
  lecture,
  settings,
  closeSettings,
}: {
  startAtTop: boolean;
  onSentence: (index: number) => void;
  follow: boolean;
  lecture?: boolean;
  settings: boolean;
  closeSettings: () => void;
  onFollow: (enabled: boolean) => void;
  course: string;
  lesson: ApiSchema<"PlayerDto">;
}) {
  const t = useT();
  const { recordings, sentences, playback } = lesson;
  const audio = useRef<HTMLAudioElement>(null);
  const queue = useRef(Promise.resolve());
  const resume = useRef(false);
  const lastSave = useRef(0);
  const [track, setTrack] = useState(
    recordings.find((r) => r.voice === playback?.voice) ?? recordings[0],
  );
  const [playing, setPlaying] = useState(false);
  const [trackSentence, setTrackSentence] = useState(!startAtTop);
  const [offset, setOffset] = useState(playback?.offset ?? 0);
  const [rate, setRate] = useState(playback?.rate ?? 1);
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState(false);
  const [volume, setVolume] = useState(100);
  const lastVolume = useRef(100);
  const muted = volume === 0;
  useEffect(() => {
    if (audio.current) audio.current.volume = volume / 100;
    if (volume > 0) lastVolume.current = volume;
  }, [track, volume]);
  const [expanded, setExpanded] = useState(false);
  const dock = useRef<HTMLElement>(null);
  const anchor = useRef<HTMLElement | null>(null);
  const expandLabel = t(
    expanded ? "courses.restoreLesson" : "courses.enlargeLesson",
  );
  const end = track.times.at(-1)!;
  const sentence = sentenceAt(track.times, offset);

  useEffect(() => {
    onSentence(trackSentence && (offset > 0 || playing) ? sentence : -1);
  }, [onSentence, offset, playing, sentence, trackSentence]);
  const toggleSize = useCallback(() => {
    const bar = dock.current;
    const reading = bar?.closest(".reading");
    if (!bar || !reading) return;
    const top = bar.getBoundingClientRect().bottom;
    anchor.current = lecture
      ? bar
      : (Array.from(
          reading.querySelectorAll<HTMLElement>(
            ".transcript h1, .passage:not([hidden])",
          ),
        ).find((el) => el.getBoundingClientRect().bottom > top) ?? bar);
    setExpanded((value) => !value);
  }, [lecture]);
  useLayoutEffect(() => {
    const target = anchor.current;
    if (!target) return;
    anchor.current = null;
    if (target === dock.current || target.matches("h1")) {
      if (expanded) window.scrollTo(0, 0);
      else target.closest(".lessonPlayer")?.scrollIntoView({ block: "start" });
    } else target.scrollIntoView({ block: "start" });
  }, [expanded]);
  useEffect(() => {
    if (!expanded) return;
    function escape(event: KeyboardEvent) {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !document.querySelector("dialog[open]")
      )
        toggleSize();
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [expanded, toggleSize]);
  function seek(ms: number) {
    setTrackSentence(true);
    setOffset(ms);
    if (audio.current) audio.current.currentTime = ms / 1000;
  }
  function save(ms: number, voice = track.voice, speed = rate) {
    lastSave.current = Date.now();
    const data = SavePlaybackDtoSchema.parse({
      lesson: lesson.id,
      offset: ms,
      voice,
      rate: speed,
    });
    queue.current = queue.current.then(async () => {
      try {
        await apiJson(
          "/api/courses/" + course + "/playback",
          PlaybackDtoSchema,
          { method: "PUT", body: JSON.stringify(data), keepalive: true },
        );
        setFailed(false);
      } catch {
        setFailed(true);
      }
    });
  }
  useEffect(() => {
    const node = audio.current!;
    const pause = () => node.pause();
    window.addEventListener("pagehide", pause);
    return () => {
      window.removeEventListener("pagehide", pause);
      node.pause();
    };
  }, [track]);
  function changeVoice(value: string) {
    const next = recordings.find((r) => r.voice === value)!;
    const times = track.times;
    const fraction =
      (offset - times[sentence]) / (times[sentence + 1] - times[sentence]);
    const ms = Math.round(
      next.times[sentence] +
        fraction * (next.times[sentence + 1] - next.times[sentence]),
    );
    resume.current = playing;
    setTrack(next);
    setOffset(ms);
    setError(false);
    save(ms, next.voice);
  }
  function update(node: HTMLAudioElement, force = false) {
    if (node !== audio.current || !node.readyState) return;
    const ms = Math.min(end, Math.round(node.currentTime * 1000));
    setOffset(ms);
    if (force || (!node.paused && Date.now() - lastSave.current > 8000))
      save(ms);
  }
  function play(node: HTMLAudioElement) {
    void node.play().catch(() => {
      if (node === audio.current) {
        setError(true);
        setPlaying(false);
      }
    });
  }
  const volumeControl = (
    <div className="volumeBox">
      <button
        type="button"
        aria-label={t(muted ? "courses.unmute" : "courses.mute")}
        onClick={() => setVolume(muted ? lastVolume.current : 0)}
      >
        {muted ? <VolumeX /> : <Volume2 />}
      </button>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={volume}
        aria-label={t("courses.volume")}
        aria-valuetext={volume + "%"}
        title={t("courses.volume") + " · " + volume + "%"}
        onChange={(event) => setVolume(event.currentTarget.valueAsNumber)}
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--blue) " +
            volume +
            "%, #dce4f2 " +
            volume +
            "%)",
        }}
      />
    </div>
  );
  const choices = (
    <div className="soundChoices">
      <div className="voicePicker">
        <AudioLines />
        <select
          aria-label={t("courses.voice")}
          value={track.voice}
          onChange={(e) => changeVoice(e.target.value)}
        >
          {recordings.map((r) => (
            <option key={r.voice} value={r.voice}>
              {r.label}
            </option>
          ))}
        </select>
        <ChevronDown />
      </div>
      <div className="ratePicker">
        <select
          aria-label={t("courses.rate")}
          value={rate}
          onChange={(e) => {
            const speed = Number(e.target.value);
            audio.current!.playbackRate = speed;
            setRate(speed);
            save(offset, track.voice, speed);
          }}
        >
          {[0.8, 1, 1.25, 1.5, 1.75, 2].map((speed) => (
            <option key={speed} value={speed}>
              {String(speed).replace(".", ",")}×
            </option>
          ))}
        </select>
        <ChevronDown />
      </div>
    </div>
  );
  return (
    <section className="narration" ref={dock}>
      <audio
        key={track.voice}
        ref={audio}
        src={track.url}
        preload="metadata"
        muted={muted}
        onLoadedMetadata={({ currentTarget: node }) => {
          node.playbackRate = rate;
          if (offset) node.currentTime = offset / 1000;
          if (resume.current) {
            resume.current = false;
            play(node);
          }
        }}
        onPlay={() => {
          setTrackSentence(true);
          setPlaying(true);
          setError(false);
          lastSave.current = Date.now();
        }}
        onPause={({ currentTarget: node }) => {
          if (node === audio.current) {
            setPlaying(false);
            update(node, true);
          }
        }}
        onTimeUpdate={({ currentTarget: node }) => update(node)}
        onSeeked={({ currentTarget: node }) => update(node, true)}
        onError={() => setError(true)}
      />
      <div className="transport">
        <button
          type="button"
          className="playButton"
          aria-label={t(playing ? "courses.pauseVoice" : "courses.playVoice")}
          onClick={() =>
            playing ? audio.current?.pause() : play(audio.current!)
          }
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <span>{display(offset)}</span>
        <input
          aria-label={t("courses.seek")}
          type="range"
          min={0}
          max={end}
          step={1}
          value={offset}
          aria-valuetext={display(offset)}
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--blue) " +
              (offset / end) * 100 +
              "%, #dce4f2 " +
              (offset / end) * 100 +
              "%)",
          }}
          onChange={(event) => seek(Number(event.target.value))}
        />
        <span>{display(end)}</span>
        {volumeControl}
      </div>
      {choices}
      {settings &&
        createPortal(
          <dialog
            className="voiceSettings"
            aria-labelledby="voiceSettingsTitle"
            ref={(el) => {
              if (el && !el.open) {
                audio.current?.pause();
                el.showModal();
              }
            }}
            onClose={closeSettings}
          >
            <strong id="voiceSettingsTitle">
              {t("courses.voiceSettings")}
            </strong>
            {choices}
            {volumeControl}
            <form method="dialog">
              <button className="cta">{t("courses.closeVoice")}</button>
            </form>
          </dialog>,
          document.body,
        )}
      <div className="sentenceTools">
        <button
          aria-label={t("courses.previousSentence")}
          disabled={sentence === 0}
          onClick={() => seek(track.times[sentence - 1])}
        >
          <SkipBack />
        </button>
        <span>
          {sentence + 1} / {sentences.length}
        </span>
        <button
          aria-label={t("courses.nextSentence")}
          disabled={sentence >= sentences.length - 1}
          onClick={() => seek(track.times[sentence + 1])}
        >
          <SkipForward />
        </button>
        {lecture && <FontTools />}
        <label>
          <input
            type="checkbox"
            checked={follow}
            onChange={(event) => onFollow(event.target.checked)}
          />
          {t(lecture ? "courses.shortFollow" : "courses.follow")}
        </label>
      </div>
      <button
        className="expandReading"
        aria-label={expandLabel}
        title={expandLabel}
        aria-pressed={expanded}
        onClick={toggleSize}
      >
        {expanded ? <Minimize /> : <Maximize />}
      </button>
      {error && <p role="alert">{t("courses.audioError")}</p>}
      {failed && <p role="alert">{t("courses.saveFailed")}</p>}
    </section>
  );
}
