package com.juliusx.gamespace

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.sin

object CyberVoicePlayer {

    fun playStartupVoice(@Suppress("UNUSED_PARAMETER") context: Context) {
        playSynthSequence(baseRoot = 220.0, isDiablo = false)
    }

    fun playPowerOnVoice(@Suppress("UNUSED_PARAMETER") context: Context) {
        playSynthSequence(baseRoot = 246.94, isDiablo = false)
    }

    fun playDiabloIgnition(@Suppress("UNUSED_PARAMETER") context: Context) {
        playSynthSequence(baseRoot = 196.0, isDiablo = true)
    }

    private fun playSynthSequence(baseRoot: Double, isDiablo: Boolean) {
        val t = Thread {
            var track: AudioTrack? = null
            try {
                val sampleRate = 44100
                val durationSec = 0.72
                val numSamples = (sampleRate * durationSec).toInt()
                val buffer = ShortArray(numSamples)

                var subPhase = 0.0
                var sweepPhase = 0.0
                val chordFreqs = if (isDiablo) {
                    doubleArrayOf(baseRoot, baseRoot * 1.498, baseRoot * 2.0, baseRoot * 2.378)
                } else {
                    doubleArrayOf(baseRoot, baseRoot * 1.498, baseRoot * 2.0, baseRoot * 2.52)
                }
                val chordPhases = DoubleArray(chordFreqs.size)

                for (i in 0 until numSamples) {
                    val sec = i.toDouble() / sampleRate
                    val progress = sec / durationSec

                    // Layer 1: Warm Sub-Bass Turbine Drop
                    val subFreq = (if (isDiablo) 128.0 else 112.0) - 74.0 * progress
                    subPhase += 2.0 * PI * subFreq / sampleRate
                    val subEnv = if (sec < 0.025) sec / 0.025 else exp(-(sec - 0.025) * 4.4)
                    val subVal = sin(subPhase) * subEnv * 0.48

                    // Layer 2: Crisp Turbine Rise Sweep
                    val sweepFreq = 140.0 + 420.0 * progress * progress
                    sweepPhase += 2.0 * PI * sweepFreq / sampleRate
                    val sweepEnv = if (sec < 0.10) sec / 0.10 else exp(-(sec - 0.10) * 5.2)
                    val sweepVal = (sin(sweepPhase) * 0.7 + sin(sweepPhase * 2.0) * 0.25) * sweepEnv * 0.18

                    // Layer 3: Crystalline Harmonic Synth Chord Chime
                    var chimeVal = 0.0
                    for (idx in chordFreqs.indices) {
                        val noteStart = 0.08 + idx * 0.06
                        chordPhases[idx] += 2.0 * PI * chordFreqs[idx] / sampleRate
                        if (sec >= noteStart) {
                            val noteElapsed = sec - noteStart
                            val noteEnv = if (noteElapsed < 0.02) noteElapsed / 0.02 else exp(-(noteElapsed - 0.02) * 5.0)
                            chimeVal += sin(chordPhases[idx]) * noteEnv * 0.14
                        }
                    }

                    val mixed = (subVal + sweepVal + chimeVal).coerceIn(-0.92, 0.92)
                    buffer[i] = (mixed * Short.MAX_VALUE).toInt()
                        .coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt())
                        .toShort()
                }

                val attrs = AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build()
                val format = AudioFormat.Builder()
                    .setSampleRate(sampleRate)
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                    .build()

                track = AudioTrack.Builder()
                    .setAudioAttributes(attrs)
                    .setAudioFormat(format)
                    .setBufferSizeInBytes(buffer.size * 2)
                    .setTransferMode(AudioTrack.MODE_STATIC)
                    .build()

                track.write(buffer, 0, buffer.size)
                track.play()
                Thread.sleep(780L)
            } catch (_: Exception) {
            } finally {
                try {
                    track?.stop()
                    track?.release()
                } catch (_: Exception) {
                }
            }
        }
        t.isDaemon = true
        t.start()
    }
}
