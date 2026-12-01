"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { SceneVariant, SceneView } from "./scene-renderer";
import "./station-scene.css";

type Props = {
  variant: SceneVariant;
  stationLabel?: string;
  progress?: number;
  className?: string;
};

type Status = "waiting" | "loading" | "ready" | "picture";

export default function StationScene({
  variant,
  stationLabel,
  progress = 0,
  className = "",
}: Props) {
  const container = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<SceneView | null>(null);
  const latestProgress = useRef(progress);
  const pointer = useRef<{ id: number; x: number } | null>(null);
  const [status, setStatus] = useState<Status>("waiting");
  const name =
    variant === "exterior" ? "음정 지하철 역사" : "음정 지하철 승강장";

  useEffect(() => {
    latestProgress.current = progress;
    view.current?.setProgress(progress);
  }, [progress]);

  useEffect(() => {
    const surface = container.current;
    const drawing = canvas.current;
    if (!surface || !drawing) return;
    let stopped = false;
    let started = false;
    setStatus("waiting");
    async function start() {
      if (stopped || started) return;
      started = true;
      setStatus("loading");
      try {
        const { createStationView } = await import("./scene-renderer");
        if (stopped) return;
        view.current = createStationView({
          canvas: drawing!,
          variant,
          progress: latestProgress.current,
          onReady: () => {
            if (!stopped) setStatus("ready");
          },
          onError: () => {
            if (!stopped) setStatus("picture");
          },
        });
      } catch {
        if (!stopped) setStatus("picture");
      }
    }
    const visibility = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          visibility.disconnect();
          void start();
        }
      },
      { rootMargin: "120px" },
    );
    visibility.observe(surface);
    return () => {
      stopped = true;
      visibility.disconnect();
      view.current?.dispose();
      view.current = null;
      pointer.current = null;
    };
  }, [variant]);

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (status !== "ready" || !event.isPrimary || event.button !== 0) return;
    pointer.current = { id: event.pointerId, x: event.clientX };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function drag(event: PointerEvent<HTMLDivElement>) {
    const previous = pointer.current;
    if (!previous || previous.id !== event.pointerId) return;
    view.current?.turn((previous.x - event.clientX) * 0.004);
    previous.x = event.clientX;
  }
  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
  }

  return (
    <figure className={`station-scene station-scene--${variant} ${className}`}>
      <figcaption className="station-scene-caption">
        <span>{stationLabel || name}</span>
        {status === "ready" && (
          <span className="station-scene-hint">좌우로 끌어 둘러보세요</span>
        )}
      </figcaption>
      <div
        className="station-scene-stage"
        ref={container}
        role="img"
        aria-label={`${name}의 입체 모형`}
        data-ready={status === "ready"}
        onPointerDown={beginDrag}
        onPointerMove={drag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={() => {
          pointer.current = null;
        }}
      >
        <img
          className="station-scene-picture"
          src={`/remaster3d/station_${variant === "exterior" ? "exterior" : "platform"}.webp`}
          alt=""
          width="1024"
          height="1024"
          decoding="async"
        />
        <canvas
          ref={canvas}
          className="station-scene-canvas"
          aria-hidden="true"
        />
      </div>
      <div className="station-scene-footer">
        <p className="station-scene-status" role="status" aria-live="polite">
          {status === "ready"
            ? "시점을 바꿔 역을 살펴보세요"
            : status === "loading"
              ? "역 풍경을 준비하고 있어요"
              : "역 풍경 둘러보기"}
        </p>
        {status === "ready" && (
          <div className="station-scene-controls" aria-label="역 풍경 시점">
            <button type="button" onClick={() => view.current?.turn(-0.2)}>
              왼쪽 보기
            </button>
            <button type="button" onClick={() => view.current?.reset()}>
              처음 시점
            </button>
            <button type="button" onClick={() => view.current?.turn(0.2)}>
              오른쪽 보기
            </button>
          </div>
        )}
      </div>
    </figure>
  );
}
