'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Maximize2, Sparkles, Layers } from 'lucide-react';

interface HeroVideoProps {
  onExploreClick?: () => void;
}

export const HeroVideo: React.FC<HeroVideoProps> = ({ onExploreClick }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [activeStage, setActiveStage] = useState<number>(1); // 1: Glide, 2: Floodlights, 3: Ball Roll, 4: Aerial Top-down
  const [time, setTime] = useState<number>(0);
  const [showCinematicModal, setShowCinematicModal] = useState<boolean>(false);
  const requestRef = useRef<number | null>(null);

  // Animation timeline logic
  // Total cycle: 16 seconds (looping)
  // 0s - 4s: Stage 1: Low-angle tracking shot gliding across dark emerald artificial turf at dusk
  // 4s - 8s: Stage 2: LED stadium floodlights flick on in sequence, volumetric mist blooms
  // 8s - 12s: Stage 3: Football rolling gently to center line with slow push-in (Pan Up + Zoom In)
  // 12s - 16s: Stage 4: Smooth transition to clean top-down aerial view of adjacent cricket & football turfs
  useEffect(() => {
    let startTime: number | null = null;
    let localTime = 0;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      if (isPlaying) {
        localTime = ((timestamp - startTime) / 1000) % 16;
        setTime(localTime);

        if (localTime < 4) {
          setActiveStage(1);
        } else if (localTime < 8) {
          setActiveStage(2);
        } else if (localTime < 12) {
          setActiveStage(3);
        } else {
          setActiveStage(4);
        }

        renderCanvas(localTime);
      }
      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying]);

  const renderCanvas = (t: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear frame
    ctx.clearRect(0, 0, width, height);

    if (t < 12) {
      // ----------------------------------------------------
      // STAGE 1, 2, 3: LOW-ANGLE PERSPECTIVE TRACKING SHOT
      // ----------------------------------------------------
      // Camera motion: Slow Push-in (Pan Up + Zoom In), Motion strength: 4/10
      const motionFactor = (t / 12);
      const zoom = 1 + motionFactor * 0.12; // stable 4/10 push-in
      const panY = motionFactor * 25; // gentle pan up

      // Dusk Sky Gradient (indigo-slate twilight to deep forest dusk)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.55);
      skyGrad.addColorStop(0, '#0a1017'); // twilight slate
      skyGrad.addColorStop(0.5, '#13211c'); // dusk deep sage
      skyGrad.addColorStop(1, '#1b3226'); // horizon glow
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height * 0.55);

      // Horizon line
      const horizonY = height * 0.42 - panY;

      // Draw Artificial Turf Pitch with Perspective Ground Plane
      const turfGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      turfGrad.addColorStop(0, '#10261b'); // deep emerald shadow
      turfGrad.addColorStop(0.3, '#173927');
      turfGrad.addColorStop(0.7, '#244e37');
      turfGrad.addColorStop(1, '#2f6044'); // foreground turf blade highlights
      ctx.fillStyle = turfGrad;
      ctx.fillRect(0, horizonY, width, height - horizonY);

      // Perspective pitch grid lines gliding forward
      const glideOffset = (t * 80) % 60;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 1.8;

      // Center line on turf
      ctx.beginPath();
      ctx.moveTo(width * 0.5, horizonY);
      ctx.lineTo(width * 0.5, height);
      ctx.stroke();

      // Horizontal perspective grid bands (turf mowing stripes)
      for (let y = horizonY; y < height; y += 30) {
        const py = y + (glideOffset * ((y - horizonY) / height));
        if (py > horizonY && py < height) {
          const alpha = Math.min(0.25, ((py - horizonY) / (height - horizonY)) * 0.25);
          ctx.fillStyle = (Math.floor(y / 30) % 2 === 0) ? `rgba(45, 90, 66, ${alpha})` : `rgba(20, 50, 35, ${alpha})`;
          ctx.fillRect(0, py, width, 18);
        }
      }

      // Center circle perspective
      const circleCenterY = height * 0.72;
      const circleRadiusX = 140 * zoom;
      const circleRadiusY = 40 * zoom;
      ctx.beginPath();
      ctx.ellipse(width * 0.5, circleCenterY, circleRadiusX, circleRadiusY, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // STAGE 2 & 3: LED Stadium Floodlights flicking on in sequence
      // 4 floodlight towers at back corners
      const lightsOnProgress = Math.max(0, Math.min(1, (t - 4) / 2.5));
      const light1 = t >= 4.2;
      const light2 = t >= 4.9;
      const light3 = t >= 5.6;
      const light4 = t >= 6.3;

      const towers = [
        { x: width * 0.12, y: horizonY - 45, on: light1 },
        { x: width * 0.35, y: horizonY - 60, on: light2 },
        { x: width * 0.65, y: horizonY - 60, on: light3 },
        { x: width * 0.88, y: horizonY - 45, on: light4 },
      ];

      // Draw floodlight towers & volumetric mist beams
      towers.forEach((tower, idx) => {
        // Tower mast
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(tower.x, horizonY);
        ctx.lineTo(tower.x, tower.y);
        ctx.stroke();

        // Tower crossbar
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(tower.x - 18, tower.y - 6, 36, 6);

        if (tower.on) {
          // Flickering bloom when just turned on
          const flicker = Math.sin(t * 20 + idx) * 0.1 + 0.9;

          // Volumetric cone mist onto pitch
          const coneGrad = ctx.createRadialGradient(
            tower.x, tower.y, 4,
            tower.x, tower.y + 180, 220
          );
          coneGrad.addColorStop(0, `rgba(240, 253, 244, ${0.85 * flicker})`);
          coneGrad.addColorStop(0.2, `rgba(220, 252, 231, ${0.4 * flicker})`);
          coneGrad.addColorStop(0.6, `rgba(187, 247, 208, ${0.12 * flicker})`);
          coneGrad.addColorStop(1, 'rgba(187, 247, 208, 0)');

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(tower.x - 15, tower.y);
          ctx.lineTo(tower.x - 140, height);
          ctx.lineTo(tower.x + 140, height);
          ctx.lineTo(tower.x + 15, tower.y);
          ctx.closePath();
          ctx.fillStyle = coneGrad;
          ctx.fill();
          ctx.restore();

          // Bright LED Bulb Cluster
          ctx.fillStyle = '#ffffff';
          for (let b = -12; b <= 12; b += 8) {
            ctx.beginPath();
            ctx.arc(tower.x + b, tower.y - 3, 3, 0, Math.PI * 2);
            ctx.fill();
          }

          // Lens flare glow
          const flare = ctx.createRadialGradient(tower.x, tower.y, 1, tower.x, tower.y, 35);
          flare.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
          flare.addColorStop(0.4, 'rgba(134, 239, 172, 0.35)');
          flare.addColorStop(1, 'rgba(134, 239, 172, 0)');
          ctx.fillStyle = flare;
          ctx.beginPath();
          ctx.arc(tower.x, tower.y, 35, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Floating volumetric dusk mist particles
      ctx.fillStyle = 'rgba(236, 253, 245, 0.08)';
      for (let i = 0; i < 18; i++) {
        const px = (width * 0.1 + ((i * 53 + t * 25) % (width * 0.8)));
        const py = horizonY + 20 + Math.sin(t + i) * 35 + (i * 12);
        ctx.beginPath();
        ctx.arc(px, py, 22 + (i % 8) * 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // STAGE 3: Football rolling gently to center line
      if (t >= 7.5) {
        // Roll progress from 7.5s to 12s
        const rollT = Math.min(1, (t - 7.5) / 3.8);
        const ballStartX = width * 0.18;
        const ballTargetX = width * 0.5;
        const ballStartY = height * 0.85;
        const ballTargetY = circleCenterY;

        // Smooth decelerating roll easing (cubic ease-out)
        const easeRoll = 1 - Math.pow(1 - rollT, 2.5);
        const ballX = ballStartX + (ballTargetX - ballStartX) * easeRoll;
        const ballY = ballStartY + (ballTargetY - ballStartY) * easeRoll;
        const ballRadius = 24 - easeRoll * 8; // gentle depth shrink as it rolls into distance

        // Realistic ball shadow on synthetic turf
        ctx.beginPath();
        ctx.ellipse(ballX, ballY + ballRadius * 0.9, ballRadius * 1.2, ballRadius * 0.35, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(10, 25, 18, 0.65)';
        ctx.fill();

        // Football body
        const ballGrad = ctx.createRadialGradient(
          ballX - ballRadius * 0.3,
          ballY - ballRadius * 0.35,
          ballRadius * 0.1,
          ballX,
          ballY,
          ballRadius
        );
        ballGrad.addColorStop(0, '#ffffff');
        ballGrad.addColorStop(0.7, '#e2e8f0');
        ballGrad.addColorStop(1, '#94a3b8');

        ctx.beginPath();
        ctx.arc(ballX, ballY, ballRadius, 0, Math.PI * 2);
        ctx.fillStyle = ballGrad;
        ctx.fill();

        // Football pentagon patches rotating with roll
        const rotation = (1 - easeRoll) * Math.PI * 8;
        ctx.save();
        ctx.translate(ballX, ballY);
        ctx.rotate(rotation);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(0, 0, ballRadius * 0.35, 0, Math.PI * 2);
        ctx.fill();

        // 3 surrounding mini patches
        for (let p = 0; p < 3; p++) {
          const angle = (p * (Math.PI * 2 / 3));
          ctx.beginPath();
          ctx.arc(Math.cos(angle) * (ballRadius * 0.6), Math.sin(angle) * (ballRadius * 0.6), ballRadius * 0.22, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

    } else {
      // ----------------------------------------------------
      // STAGE 4: TOP-DOWN AERIAL VIEW OF ADJACENT CRICKET & FOOTBALL TURFS
      // ----------------------------------------------------
      const aerialT = (t - 12) / 4; // 0 to 1

      // Clean matte slate background with subtle perimeter glow
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, width, height);

      // Arena ground boundary
      ctx.fillStyle = '#14281f';
      const margin = 28;
      ctx.roundRect(margin, margin, width - margin * 2, height - margin * 2, 16);
      ctx.fill();

      // Divider line between Football (Left) and Cricket (Right)
      const splitX = width * 0.52;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(splitX, margin);
      ctx.lineTo(splitX, height - margin);
      ctx.stroke();

      // LEFT TURF: 5v5 Football Pitch
      const fbX = margin + 18;
      const fbY = margin + 18;
      const fbW = splitX - margin - 36;
      const fbH = height - margin * 2 - 36;

      ctx.fillStyle = '#1c3e2d';
      ctx.fillRect(fbX, fbY, fbW, fbH);

      // Football pitch lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 2;
      ctx.strokeRect(fbX, fbY, fbW, fbH);

      // Halfway line & center circle
      const fbMidY = fbY + fbH * 0.5;
      ctx.beginPath();
      ctx.moveTo(fbX, fbMidY);
      ctx.lineTo(fbX + fbW, fbMidY);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(fbX + fbW * 0.5, fbMidY, 32, 0, Math.PI * 2);
      ctx.stroke();

      // Penalty boxes top & bottom
      ctx.strokeRect(fbX + fbW * 0.25, fbY, fbW * 0.5, 36);
      ctx.strokeRect(fbX + fbW * 0.25, fbY + fbH - 36, fbW * 0.5, 36);

      // RIGHT TURF: Box Cricket Pitch & Net Arena
      const crX = splitX + 18;
      const crY = margin + 18;
      const crW = width - splitX - margin - 36;
      const crH = height - margin * 2 - 36;

      ctx.fillStyle = '#1a3727';
      ctx.fillRect(crX, crY, crW, crH);

      // Outer boundary rope
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(crX, crY, crW, crH);

      // 22-Yard Cricket Pitch (buff clay color in center)
      const pitchW = crW * 0.32;
      const pitchH = crH * 0.75;
      const pitchX = crX + (crW - pitchW) * 0.5;
      const pitchY = crY + (crH - pitchH) * 0.5;

      ctx.fillStyle = '#b49f7e'; // turf clay matting
      ctx.fillRect(pitchX, pitchY, pitchW, pitchH);

      // Stumps and popping crease lines
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pitchX, pitchY + 22);
      ctx.lineTo(pitchX + pitchW, pitchY + 22);
      ctx.moveTo(pitchX, pitchY + pitchH - 22);
      ctx.lineTo(pitchX + pitchW, pitchY + pitchH - 22);
      ctx.stroke();

      // Floating live stadium floodlight markers in aerial view
      const aerialPoles = [
        { x: fbX + 10, y: fbY + 10 },
        { x: fbX + fbW - 10, y: fbY + 10 },
        { x: fbX + 10, y: fbY + fbH - 10 },
        { x: fbX + fbW - 10, y: fbY + fbH - 10 },
        { x: crX + 10, y: crY + 10 },
        { x: crX + crW - 10, y: crY + 10 },
        { x: crX + 10, y: crY + crH - 10 },
        { x: crX + crW - 10, y: crY + crH - 10 },
      ];

      aerialPoles.forEach((p) => {
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(74, 222, 128, 0.25)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 14, 0, Math.PI * 2);
        ctx.fill();
      });

      // Overlay Labels
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('5v5 PRO FOOTBALL TURF', fbX + fbW * 0.5, fbY + 28);
      ctx.fillText('BOX CRICKET ARENA', crX + crW * 0.5, crY + 28);
      ctx.font = '10px system-ui, sans-serif';
      ctx.fillStyle = '#86efac';
      ctx.fillText('LIVE • FLOODLIGHTS ON • SLOTS OPEN', fbX + fbW * 0.5, fbY + 44);
      ctx.fillText('LIVE • DUAL NETS • SLOTS OPEN', crX + crW * 0.5, crY + 44);
    }
  };

  const jumpToStage = (stage: number) => {
    setActiveStage(stage);
    let targetTime = 0;
    if (stage === 1) targetTime = 1;
    if (stage === 2) targetTime = 5.5;
    if (stage === 3) targetTime = 9.2;
    if (stage === 4) targetTime = 13.5;
    setTime(targetTime);
    renderCanvas(targetTime);
  };

  return (
    <div className="relative w-full overflow-hidden rounded-[24px] sm:rounded-[32px] bg-slate-950 shadow-2xl border border-slate-800/80 group">
      {/* Dynamic 60fps Canvas Renderer */}
      <canvas
        ref={canvasRef}
        width={960}
        height={540}
        className="w-full h-[360px] sm:h-[460px] md:h-[520px] object-cover transition-transform duration-700 select-none cursor-pointer"
        onClick={() => setIsPlaying(!isPlaying)}
      />

      {/* Subtle Cinematic Vignette & Matte Overlay */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/30" />

      {/* Top Left Cinematic Specs HUD Pill */}
      <div className="absolute top-4 left-4 sm:top-6 sm:left-6 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/85 backdrop-blur-md border border-white/10 text-white shadow-lg">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-semibold tracking-wider uppercase text-emerald-300">
            Cinematic 4K • 60 FPS
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[11px] text-slate-300">
          <Layers className="w-3.5 h-3.5 text-turf-400" />
          <span>Motion: Pan Up + Zoom [4/10]</span>
        </div>
      </div>

      {/* Top Right Sound & Expand Controls */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 flex items-center gap-2">
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="p-2 sm:p-2.5 rounded-full bg-slate-900/85 hover:bg-slate-800 text-white backdrop-blur-md border border-white/10 transition shadow-md"
          title={isMuted ? 'Atmospheric dusk audio muted' : 'Audio active'}
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
        </button>
        <button
          onClick={() => setShowCinematicModal(true)}
          className="p-2 sm:p-2.5 rounded-full bg-slate-900/85 hover:bg-slate-800 text-white backdrop-blur-md border border-white/10 transition shadow-md"
          title="Expand Cinematic Experience"
        >
          <Maximize2 className="w-4 h-4 text-slate-200" />
        </button>
      </div>

      {/* Bottom Center Stage Selector & Narrative Bar */}
      <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-8 sm:right-8 flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-white/10 text-white">
        {/* Play/Pause & Stage description */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-9 h-9 rounded-full bg-white text-slate-950 flex items-center justify-center hover:bg-slate-200 transition shrink-0 shadow-md"
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-slate-950" /> : <Play className="w-4 h-4 fill-slate-950 ml-0.5" />}
          </button>
          <div className="text-left">
            <div className="text-xs font-semibold text-white flex items-center gap-1.5">
              <span>
                {activeStage === 1 && 'Low-angle tracking shot gliding across dark emerald turf at dusk'}
                {activeStage === 2 && 'LED stadium floodlights flicking on in sequence with volumetric mist'}
                {activeStage === 3 && 'Smooth transition following football rolling gently to center line'}
                {activeStage === 4 && 'Clean top-down aerial view of adjacent cricket and football turfs'}
              </span>
            </div>
            <div className="text-[10px] text-slate-400 flex items-center gap-2 mt-0.5">
              <span>Muted slate & forest green palette</span>
              <span>•</span>
              <span>Shallow depth of field</span>
            </div>
          </div>
        </div>

        {/* 4-Stage Scrub Pills */}
        <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
          {[
            { id: 1, label: '1. Glide' },
            { id: 2, label: '2. Floodlights' },
            { id: 3, label: '3. Ball Roll' },
            { id: 4, label: '4. Aerial' },
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => jumpToStage(s.id)}
              className={`px-2.5 py-1 text-[11px] rounded-full transition font-medium ${
                activeStage === s.id
                  ? 'bg-turf-500 text-white shadow-sm'
                  : 'bg-white/10 hover:bg-white/20 text-slate-300'
              }`}
            >
              {s.label}
            </button>
          ))}
          <button
            onClick={() => jumpToStage(1)}
            className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 ml-1"
            title="Replay Sequence"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Expanded Cinematic Dialog */}
      {showCinematicModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-fadeIn">
          <div className="relative w-full max-w-5xl rounded-3xl bg-slate-900 border border-slate-700 overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-slate-800 text-white">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-semibold tracking-wide">
                  Horizon Turfs — Master Cinematic Sequence (4K 60FPS)
                </h3>
              </div>
              <button
                onClick={() => setShowCinematicModal(false)}
                className="text-slate-400 hover:text-white text-sm font-medium px-3 py-1 rounded-full bg-slate-800"
              >
                Close ✕
              </button>
            </div>
            <div className="p-4 sm:p-6 text-white space-y-4">
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Cinematic low-angle tracking shot gliding across dark emerald artificial turf at dusk. LED stadium floodlights flick on in sequence, casting soft volumetric mist across the pitch. Smooth camera transition following a football rolling gently to the center line, shifting into a clean top-down aerial view of adjacent cricket and football turfs.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-slate-400 block text-[10px] uppercase">Palette</span>
                  <span className="font-semibold text-emerald-300">Dark Emerald & Slate</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-slate-400 block text-[10px] uppercase">Camera Motion</span>
                  <span className="font-semibold text-white">Pan Up + Zoom In [4/10]</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-slate-400 block text-[10px] uppercase">Lighting</span>
                  <span className="font-semibold text-amber-300">Sequenced High-Mast LED</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-slate-400 block text-[10px] uppercase">Format</span>
                  <span className="font-semibold text-white">4K UHD • 60 FPS</span>
                </div>
              </div>
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => {
                    setShowCinematicModal(false);
                    if (onExploreClick) onExploreClick();
                  }}
                  className="px-6 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition shadow-lg"
                >
                  Proceed to Live City Turfs ↗
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
