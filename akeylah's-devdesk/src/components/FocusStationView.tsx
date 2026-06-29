import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles, 
  Flame, BatteryCharging, Headphones, Compass, Layout, 
  CheckSquare, Check, HelpCircle, ArrowRight, Zap
} from 'lucide-react';
import { useStore } from '../store';

// Define the custom ambient sound keys
type AmbientSoundKey = 'spaceDrone' | 'binauralBeats' | 'brownNoise' | 'forestRain';

export default function FocusStationView() {
  const { tasks, updateTask } = useStore();

  // Pomodoro timer states
  const [timerMode, setTimerMode] = useState<'focus' | 'shortBreak' | 'longBreak'>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerActive, setTimerActive] = useState(false);
  const [timerTotal, setTimerTotal] = useState(25 * 60);

  // Active Focus Task state
  const [focusedTaskId, setFocusedTaskId] = useState<string>('');
  const activeFocusTask = useMemo(() => tasks.find(t => t.id === focusedTaskId), [tasks, focusedTaskId]);

  // Audio Synthesizer ref structures
  const audioCtxRef = useRef<AudioContext | null>(null);
  
  // Node references for continuous volume management
  const gainsRef = useRef<Record<string, GainNode>>({});
  const soundSourcesRef = useRef<Record<string, any>>({}); // holds source nodes

  // Sound States
  const [soundVolumes, setSoundVolumes] = useState<Record<AmbientSoundKey, number>>({
    spaceDrone: 0,
    binauralBeats: 0,
    brownNoise: 0,
    forestRain: 0,
  });

  const [soundMuted, setSoundMuted] = useState<Record<AmbientSoundKey, boolean>>({
    spaceDrone: false,
    binauralBeats: false,
    brownNoise: false,
    forestRain: false,
  });

  // Canvas visualizer reference
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameId = useRef<number | null>(null);

  // Quick statistics / milestones
  const [completedSessions, setCompletedSessions] = useState(0);

  // Sound configs
  const soundConfigs = {
    spaceDrone: { label: 'Cosmic Drone', desc: 'FM filter sweep pad' },
    binauralBeats: { label: 'Binaural Theta (4Hz)', desc: '140Hz / 144Hz stereo beat' },
    brownNoise: { label: 'Deep Ocean Rumble', desc: 'Focusing brownian frequency' },
    forestRain: { label: 'Calming Forest Rain', desc: 'Pink noise & drizzle crackle' }
  };

  // Switch Timer modes
  const handleModeChange = (mode: 'focus' | 'shortBreak' | 'longBreak') => {
    setTimerActive(false);
    setTimerMode(mode);
    let mins = 25;
    if (mode === 'shortBreak') mins = 5;
    if (mode === 'longBreak') mins = 15;
    setSecondsLeft(mins * 60);
    setTimerTotal(mins * 60);
  };

  // Timer Tick Trigger
  useEffect(() => {
    let interval: any = null;
    if (timerActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft(prev => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && timerActive) {
      setTimerActive(false);
      // Play a high pitched synth alert
      playAlertBeep();
      if (timerMode === 'focus') {
        setCompletedSessions(prev => prev + 1);
        alert('🎉 Focus session completed! Time for a well-deserved break.');
      } else {
        alert('🧘 Break is over. Ready to dial back into focus?');
      }
    }
    return () => clearInterval(interval);
  }, [timerActive, secondsLeft, timerMode]);

  // Alert Beep sound synthesis
  const playAlertBeep = () => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5
      
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.65);
    } catch (e) {
      console.warn('Audio alert fail:', e);
    }
  };

  // Initialize or grab current AudioContext
  const getAudioContext = (): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!audioCtxRef.current) {
      // Create new AudioContext
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        audioCtxRef.current = new AudioCtxClass();
      }
    }
    // Resume context if browser suspended it (due to auto-play policies)
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  // Format Timer label
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Calculate SVG Circle Stroke Offset
  const progressPercent = secondsLeft / timerTotal;
  const strokeDashoffset = 2 * Math.PI * 90 * (1 - progressPercent);

  // Synthesize and toggle individual tracks
  const setVolumeForTrack = (key: AmbientSoundKey, vol: number) => {
    setSoundVolumes(prev => ({ ...prev, [key]: vol }));
    
    // Lazy initialize AudioContext on user volume interaction
    const ctx = getAudioContext();
    if (!ctx) return;

    // Start sound generation node if not already running
    if (!soundSourcesRef.current[key]) {
      startSoundGenerator(key);
    }

    // Apply exact gain settings
    const gainNode = gainsRef.current[key];
    if (gainNode) {
      const isMuted = soundMuted[key];
      const targetVol = isMuted ? 0 : vol / 100;
      // smooth gain transition to avoid pops/clicks
      gainNode.gain.setTargetAtTime(targetVol, ctx.currentTime, 0.05);
    }
  };

  const toggleMuteForTrack = (key: AmbientSoundKey) => {
    const nextMuted = !soundMuted[key];
    setSoundMuted(prev => ({ ...prev, [key]: nextMuted }));

    const ctx = getAudioContext();
    if (!ctx) return;

    if (!soundSourcesRef.current[key]) {
      startSoundGenerator(key);
    }

    const gainNode = gainsRef.current[key];
    if (gainNode) {
      const targetVol = nextMuted ? 0 : soundVolumes[key] / 100;
      gainNode.gain.setTargetAtTime(targetVol, ctx.currentTime, 0.03);
    }
  };

  // Synthesizers definitions
  const startSoundGenerator = (key: AmbientSoundKey) => {
    const ctx = getAudioContext();
    if (!ctx) return;

    // Create unique track Gain Node
    const trackGain = ctx.createGain();
    trackGain.gain.setValueAtTime(0, ctx.currentTime);
    trackGain.connect(ctx.destination);
    gainsRef.current[key] = trackGain;

    if (key === 'binauralBeats') {
      // 140Hz and 144Hz detuned sine wave creates a 4Hz binaural wave in headphones
      const oscL = ctx.createOscillator();
      const oscR = ctx.createOscillator();
      const merger = ctx.createChannelMerger(2);
      const gainL = ctx.createGain();
      const gainR = ctx.createGain();

      oscL.type = 'sine';
      oscL.frequency.setValueAtTime(140, ctx.currentTime);

      oscR.type = 'sine';
      oscR.frequency.setValueAtTime(144, ctx.currentTime);

      oscL.connect(gainL);
      oscR.connect(gainR);

      // Stereo split
      gainL.connect(merger, 0, 0);
      gainR.connect(merger, 0, 1);
      
      merger.connect(trackGain);

      oscL.start();
      oscR.start();

      soundSourcesRef.current[key] = { oscL, oscR };

    } else if (key === 'spaceDrone') {
      // Cosmic Drone pad with slow sweeping LFO filter
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(55, ctx.currentTime); // A1 note

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(110.2, ctx.currentTime); // A2 slightly detuned

      filter.type = 'lowpass';
      filter.Q.setValueAtTime(6, ctx.currentTime);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.08, ctx.currentTime); // extremely slow sweep

      lfoGain.gain.setValueAtTime(180, ctx.currentTime); // frequency sweep span

      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency); // modulating lowpass cut-off

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(trackGain);

      lfo.start();
      osc1.start();
      osc2.start();

      soundSourcesRef.current[key] = { osc1, osc2, lfo };

    } else if (key === 'brownNoise') {
      // Deep ocean rumble via Brownian Buffer
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + (0.018 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.8; // amplify deep waves
      }

      const bufferSource = ctx.createBufferSource();
      bufferSource.buffer = noiseBuffer;
      bufferSource.loop = true;
      
      // Add a mild lowpass to make it even rounder
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(400, ctx.currentTime);

      bufferSource.connect(lowpass);
      lowpass.connect(trackGain);
      bufferSource.start();

      soundSourcesRef.current[key] = bufferSource;

    } else if (key === 'forestRain') {
      // Forest rain: Pink noise + random raindrop crackle impulses
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      
      // Pink Noise filter coefficients
      let b0=0, b1=0, b2=0, b3=0, b4=0, b5=0, b6=0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        output[i] *= 0.13; 
        b6 = white * 0.115926;
      }

      const rainSource = ctx.createBufferSource();
      rainSource.buffer = noiseBuffer;
      rainSource.loop = true;

      // Filter sweeps for breeze/forest wind simulation
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.setValueAtTime(800, ctx.currentTime);
      windFilter.Q.setValueAtTime(1.5, ctx.currentTime);

      // Low frequency modulator for wind swells
      const windLFO = ctx.createOscillator();
      windLFO.frequency.setValueAtTime(0.04, ctx.currentTime);
      const windLfoGain = ctx.createGain();
      windLfoGain.gain.setValueAtTime(450, ctx.currentTime);

      windLFO.connect(windLfoGain);
      windLfoGain.connect(windFilter.frequency);

      // Pair a slow random crackle for drops
      const rainLFO = ctx.createOscillator();
      rainLFO.type = 'sawtooth';
      rainLFO.frequency.setValueAtTime(8, ctx.currentTime); // clicking pace
      
      const clickFilter = ctx.createBiquadFilter();
      clickFilter.type = 'peaking';
      clickFilter.frequency.setValueAtTime(4500, ctx.currentTime);
      clickFilter.Q.setValueAtTime(12, ctx.currentTime);

      rainSource.connect(windFilter);
      windFilter.connect(trackGain);
      
      rainLFO.connect(clickFilter);
      clickFilter.connect(trackGain);

      windLFO.start();
      rainLFO.start();
      rainSource.start();

      soundSourcesRef.current[key] = { rainSource, windLFO, rainLFO };
    }
  };

  // Waveform Canvas Visualizer loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let offset = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const activeKeys = Object.keys(soundVolumes).filter(k => soundVolumes[k as AmbientSoundKey] > 0 && !soundMuted[k as AmbientSoundKey]);
      const maxVolume = activeKeys.length > 0 ? Math.max(...activeKeys.map(k => soundVolumes[k as AmbientSoundKey])) : 0;
      
      const amp = maxVolume > 0 ? (maxVolume / 100) * 15 : 0;
      const speed = maxVolume > 0 ? 0.08 : 0.01;

      ctx.beginPath();
      ctx.lineWidth = 1.5;
      
      // Beautiful layered neon-glow gradients
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
      gradient.addColorStop(0, '#6366f1'); // Indigo
      gradient.addColorStop(0.5, '#ec4899'); // Pink
      gradient.addColorStop(1, '#f59e0b'); // Amber
      ctx.strokeStyle = gradient;

      // Draw primary wave
      for (let x = 0; x < canvas.width; x++) {
        const y = canvas.height / 2 + Math.sin(x * 0.015 + offset) * amp + Math.cos(x * 0.008 + offset * 1.5) * (amp * 0.5);
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Layered secondary subtle wave
      if (amp > 0) {
        ctx.beginPath();
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.25)';
        for (let x = 0; x < canvas.width; x++) {
          const y = canvas.height / 2 + Math.cos(x * 0.02 - offset) * (amp * 0.8) + Math.sin(x * 0.005 - offset * 1.1) * (amp * 0.3);
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }

      offset += speed;
      animationFrameId.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [soundVolumes, soundMuted]);

  // Clean up Web Audio nodes on unmount to prevent leaks/double audio!
  useEffect(() => {
    return () => {
      // Stop all sounds
      Object.keys(soundSourcesRef.current).forEach(key => {
        try {
          const src = soundSourcesRef.current[key];
          if (src) {
            if (src.stop) {
              src.stop();
            } else if (src.rainSource && src.rainSource.stop) {
              src.rainSource.stop();
              src.windLFO.stop();
              src.rainLFO.stop();
            } else if (src.oscL) {
              src.oscL.stop();
              src.oscR.stop();
            } else if (src.osc1) {
              src.osc1.stop();
              src.osc2.stop();
              src.lfo.stop();
            }
          }
        } catch (e) {
          // ignore already stopped node errors
        }
      });
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-dark pb-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <Headphones className="text-indigo-400" size={24} /> Ambient Focus Station
          </h1>
          <p className="text-gray-400 text-sm mt-1">Isolate your workspace using customized Pomodoro cycles and an offline-synthesized ambient drone engine.</p>
        </div>

        {/* Focus Stats indicators */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="p-2 bg-indigo-500/5 border border-indigo-500/10 rounded-xl flex items-center gap-2">
            <Flame className="text-amber-500" size={14} />
            <span className="text-gray-400">Streak Sessions:</span>
            <strong className="text-white">{completedSessions} completed</strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Pomodoro Timer Panel (col-span-5) */}
        <div className="lg:col-span-5 p-6 bg-bg-card border border-border-dark rounded-2xl flex flex-col items-center justify-center space-y-6 shadow-xl relative overflow-hidden">
          
          {/* Subtle cosmic background glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>
          
          {/* Presets Button selector */}
          <div className="bg-bg-sidebar border border-border-dark rounded-xl p-1 flex gap-1 w-full relative z-10">
            {(['focus', 'shortBreak', 'longBreak'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => handleModeChange(mode)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  timerMode === mode 
                    ? 'bg-indigo-600 text-white shadow' 
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {mode === 'focus' ? 'Focus Session' : mode === 'shortBreak' ? 'Short Break' : 'Long Break'}
              </button>
            ))}
          </div>

          {/* Large circular timer clock */}
          <div className="relative w-56 h-56 flex items-center justify-center z-10">
            {/* SVG circle stroke representation */}
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle 
                cx="112" 
                cy="112" 
                r="90" 
                className="stroke-border-dark fill-transparent" 
                strokeWidth="6"
              />
              <circle 
                cx="112" 
                cy="112" 
                r="90" 
                className={`fill-transparent transition-all duration-300 ${
                  timerMode === 'focus' ? 'stroke-indigo-500' : 'stroke-emerald-400'
                }`}
                strokeWidth="6"
                strokeDasharray="565.48"
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>

            {/* In-circle clock digits */}
            <div className="text-center space-y-1 select-none">
              <span className="font-mono font-bold text-4xl text-white tracking-wider block">
                {formatTime(secondsLeft)}
              </span>
              <span className="text-[10px] font-mono text-gray-500 uppercase font-bold tracking-widest block">
                {timerActive ? 'ISOLATION ACTIVE' : 'TIMER SUSPENDED'}
              </span>
            </div>
          </div>

          {/* Clock controls buttons */}
          <div className="flex items-center gap-3 w-full relative z-10">
            <button
              onClick={() => {
                // Initialize audioCtx context if clicking play
                if (!timerActive) {
                  getAudioContext();
                }
                setTimerActive(prev => !prev);
              }}
              className={`flex-1 py-3 text-sm font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                timerActive 
                  ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-md' 
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md'
              }`}
            >
              {timerActive ? (
                <>
                  <Pause size={16} /> Suspend Timer
                </>
              ) : (
                <>
                  <Play size={16} /> Dial Into Focus
                </>
              )}
            </button>
            <button
              onClick={() => handleModeChange(timerMode)}
              className="p-3 bg-white/5 hover:bg-white/10 text-gray-300 border border-white/5 rounded-xl transition-all cursor-pointer"
              title="Reset Timer"
            >
              <RotateCcw size={16} />
            </button>
          </div>

          {/* pinned focused objective card */}
          <div className="w-full pt-4 border-t border-border-dark space-y-2 relative z-10">
            <span className="text-[9px] font-mono font-bold text-gray-500 uppercase tracking-wider block">Target Focus Objective</span>
            
            {focusedTaskId ? (
              <div className="p-3 bg-bg-sidebar/50 border border-border-dark rounded-xl flex items-center justify-between gap-3 text-xs">
                <div className="truncate">
                  <h4 className="font-semibold text-gray-200 truncate">{activeFocusTask?.title || 'Selected Objective'}</h4>
                  <span className="text-[10px] font-mono text-gray-500">Scheduled: {activeFocusTask?.dueDate || 'General Task'}</span>
                </div>
                <button
                  onClick={() => {
                    if (focusedTaskId) {
                      updateTask(focusedTaskId, { status: 'Done', completedDate: '2026-06-28' });
                      setFocusedTaskId('');
                      playAlertBeep();
                      alert('🔥 Task completed! Awesome work.');
                    }
                  }}
                  className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-lg transition-all cursor-pointer"
                  title="Mark active objective completed"
                >
                  <Check size={14} />
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <select 
                  value={focusedTaskId}
                  onChange={(e) => setFocusedTaskId(e.target.value)}
                  className="w-full bg-bg-input border border-border-dark rounded-xl p-2.5 text-xs text-gray-300 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="">-- Pin active Task to Screen --</option>
                  {tasks.filter(t => t.status !== 'Done').map(t => (
                    <option key={t.id} value={t.id}>{t.title} ({t.priority})</option>
                  ))}
                </select>
                <span className="text-[10px] font-mono text-gray-500 block leading-relaxed">💡 Select an active backlog task to anchor on your screen during the session.</span>
              </div>
            )}
          </div>

        </div>

        {/* Right Side: Sound Engine Control Grid (col-span-7) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Waves Visualizer Card */}
          <div className="p-4 bg-bg-card border border-border-dark rounded-2xl space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono text-indigo-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Zap size={10} className="animate-bounce" /> Waveform Resonance
              </span>
              <span className="text-[9px] font-mono text-gray-500 uppercase">Interactive Feedback Loop</span>
            </div>
            
            {/* Canvas node */}
            <div className="h-16 bg-bg-dark/40 border border-border-dark/60 rounded-xl overflow-hidden relative">
              <canvas 
                ref={canvasRef} 
                width="600" 
                height="64"
                className="w-full h-full block"
              />
            </div>
          </div>

          {/* Sound Modules Board */}
          <div className="p-5 bg-bg-card border border-border-dark rounded-2xl space-y-4 shadow-xl">
            <div className="border-b border-border-dark pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2 font-display">
                <Compass className="text-indigo-400" size={16} /> Synthesizer Sound Board
              </h3>
              <p className="text-xs text-gray-400 mt-1">Each slider generates raw audio frequencies dynamically. Synthesized on-the-fly, completely offline.</p>
            </div>

            <div className="space-y-4">
              {(Object.keys(soundConfigs) as AmbientSoundKey[]).map(key => {
                const conf = soundConfigs[key];
                const volume = soundVolumes[key];
                const isMuted = soundMuted[key];

                return (
                  <div key={key} className="p-3.5 bg-bg-sidebar/30 border border-border-dark rounded-xl flex items-center justify-between gap-4">
                    
                    {/* Sound Details */}
                    <div className="w-1/3 min-w-0">
                      <h4 className="text-xs font-bold text-gray-200 truncate font-display">{conf.label}</h4>
                      <p className="text-[10px] text-gray-500 font-mono truncate">{conf.desc}</p>
                    </div>

                    {/* Volume Slider controller */}
                    <div className="flex-1 flex items-center gap-3">
                      <span className="text-[10px] font-mono text-gray-500 w-6 text-right">
                        {volume}%
                      </span>
                      <input 
                        type="range"
                        min="0"
                        max="100"
                        value={volume}
                        onChange={(e) => setVolumeForTrack(key, Number(e.target.value))}
                        className="flex-1 h-1.5 bg-bg-dark/80 rounded-lg cursor-pointer accent-indigo-500 focus:outline-none"
                      />
                    </div>

                    {/* Mute toggle button */}
                    <button
                      onClick={() => toggleMuteForTrack(key)}
                      disabled={volume === 0}
                      className={`p-2 rounded-lg border transition-all cursor-pointer ${
                        volume === 0
                          ? 'opacity-20 bg-transparent text-gray-700 border-transparent cursor-not-allowed'
                          : isMuted 
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' 
                          : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/20'
                      }`}
                      title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
                    >
                      {isMuted || volume === 0 ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    </button>

                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-border-dark flex items-start gap-2.5 text-[10px] font-mono text-gray-500 leading-relaxed">
              <HelpCircle size={14} className="shrink-0 mt-0.5 text-indigo-500" />
              <span>For optimal brain entrainment, use stereo headphones when listening to the <strong>Binaural Theta</strong> module. The slight 4Hz difference stimulates deep focused states.</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
