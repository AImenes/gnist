import { useEffect, useRef, useState } from 'react'
import { useT } from '../i18n'
import type { Term } from '../lib/fourier'

/** The displayed rotation is slowed down. Listen at a fixed 220 Hz fundamental. */
function playWave(context: AudioContext, terms: Term[]) {
  const imaginary = new Float32Array(terms[terms.length - 1].n + 1)
  for (const { n, a } of terms) imaginary[n] = a
  const wave = context.createPeriodicWave(new Float32Array(imaginary.length), imaginary, { disableNormalization: true })
  const oscillator = context.createOscillator()
  oscillator.setPeriodicWave(wave)
  oscillator.frequency.value = 220
  const volume = context.createGain()
  volume.gain.value = 0
  volume.gain.setTargetAtTime(0.09, context.currentTime, 0.008)
  oscillator.connect(volume).connect(context.destination)
  oscillator.start()
  return () => {
    volume.gain.setTargetAtTime(0, context.currentTime, 0.008)
    oscillator.stop(context.currentTime + 0.05)
  }
}

export function WaveAudio({ terms }: { terms: Term[] }) {
  const { t } = useT()
  const context = useRef<AudioContext | null>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const mute = () => { if (document.hidden) setPlaying(false) }
    document.addEventListener('visibilitychange', mute)
    return () => {
      document.removeEventListener('visibilitychange', mute)
      void context.current?.close()
    }
  }, [])

  useEffect(() => {
    if (playing && context.current) return playWave(context.current, terms)
  }, [playing, terms])

  async function toggle() {
    if (playing) return setPlaying(false)
    try {
      context.current ??= new AudioContext()
      await context.current.resume()
      if (!document.hidden) setPlaying(true)
    } catch {
      setFailed(true)
    }
  }

  const label = failed ? t('fourier.noSound') : playing ? t('fourier.soundOff') : t('fourier.soundOn')
  return (
    <button type="button" className="btn icon-btn sound-btn" onClick={toggle} aria-label={label} title={label} disabled={failed} aria-pressed={playing}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 9h4l5-4v14l-5-4H3z" />
        <path d={playing ? 'M16 8q4 4 0 8M19 5q7 7 0 14' : 'M16 10l5 5m0-5-5 5'} />
      </svg>
    </button>
  )
}
