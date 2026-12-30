/**
 * Audio helpers for Sapiens GeoBio-Intelligence Core
 * Handles 24kHz raw PCM decoding from Gemini TTS and synthetic electromagnetic harmonic hums
 */

let sharedAudioContext: AudioContext | null = null;

export function getAudioContext(sampleRate = 24000): AudioContext {
  if (!sharedAudioContext || sharedAudioContext.state === "closed") {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    sharedAudioContext = new AudioCtx({ sampleRate });
  }
  if (sharedAudioContext.state === "suspended") {
    sharedAudioContext.resume();
  }
  return sharedAudioContext;
}

/**
 * Decodes base64 raw 16-bit PCM little-endian audio (24kHz) and plays it
 */
export async function playPcmAudio(base64Data: string): Promise<void> {
  const binaryString = atob(base64Data);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  // 16-bit PCM little endian
  const int16Array = new Int16Array(bytes.buffer);
  const float32Array = new Float32Array(int16Array.length);
  for (let i = 0; i < int16Array.length; i++) {
    float32Array[i] = int16Array[i] / 32768.0;
  }

  const audioCtx = getAudioContext(24000);
  const audioBuffer = audioCtx.createBuffer(1, float32Array.length, 24000);
  audioBuffer.getChannelData(0).set(float32Array);

  const sourceNode = audioCtx.createBufferSource();
  sourceNode.buffer = audioBuffer;
  sourceNode.connect(audioCtx.destination);
  sourceNode.start();
}

/**
 * Generates an electromagnetic resonance harmonic pulse
 */
export function playResonanceTone(freqHz: number, durationMs = 350) {
  try {
    const audioCtx = getAudioContext(44100);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    // Clamp frequency to audible range for human operator
    const audibleFreq = Math.min(Math.max((freqHz % 1200) + 180, 120), 1800);
    osc.type = "sine";
    osc.frequency.setValueAtTime(audibleFreq, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, audioCtx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + durationMs / 1000);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + durationMs / 1000);
  } catch {
    // AudioContext user gesture fallback
  }
}
