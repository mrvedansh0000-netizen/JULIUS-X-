package com.juliusx.gamespace

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import android.speech.tts.TextToSpeech
import java.util.Locale
import kotlin.math.PI
import kotlin.math.sin

object CyberVoicePlayer {

    @Volatile
    private var tts: TextToSpeech? = null

    @Volatile
    private var ttsReady = false

    @Volatile
    private var pendingLine: String? = null

    fun playStartupVoice(context: Context) {
        playCyberSweep()
        speak(context.applicationContext, "Julius... X!")
    }

    fun playPowerOnVoice(context: Context) {
        playCyberSweep()
        speak(context.applicationContext, "Julius X, Game Turbo Online")
    }

    private fun speak(appContext: Context, phrase: String) {
        try {
            val engine = tts
            if (engine != null && ttsReady) {
                engine.setPitch(0.78f)
                engine.setSpeechRate(0.82f)
                engine.speak(phrase, TextToSpeech.QUEUE_FLUSH, null, "julius_x_voice")
                return
            }

            pendingLine = phrase
            if (tts == null) {
                tts = TextToSpeech(appContext) { status ->
                    if (status == TextToSpeech.SUCCESS) {
                        val active = tts ?: return@TextToSpeech
                        active.language = Locale.US
                        active.setPitch(0.78f)
                        active.setSpeechRate(0.82f)
                        ttsReady = true
                        pendingLine?.let { line ->
                            active.speak(line, TextToSpeech.QUEUE_FLUSH, null, "julius_x_voice")
                            pendingLine = null
                        }
                    }
                }
            }
        } catch (_: Exception) {
        }
    }

    private fun playCyberSweep() {
        val t = Thread {
            var track: AudioTrack? = null
            try {
                val sampleRate = 22050
                val durationSec = 0.34
                val numSamples = (sampleRate * durationSec).toInt()
                val buffer = ShortArray(numSamples)
                var phase = 0.0

                for (i in 0 until numSamples) {
                    val progress = i.toDouble() / numSamples
                    val freq = 135.0 + 390.0 * progress * progress
                    val env = if (progress < 0.15) progress / 0.15 else (1.0 - progress) / 0.85
                    phase += 2.0 * PI * freq / sampleRate
                    val sample = (sin(phase) * 0.45 * env * Short.MAX_VALUE).toInt()
                    buffer[i] = sample.coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt()).toShort()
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
                Thread.sleep(380L)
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
