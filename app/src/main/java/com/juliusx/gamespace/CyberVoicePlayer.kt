package com.juliusx.gamespace

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import android.os.Build
import android.speech.tts.TextToSpeech
import android.speech.tts.Voice
import java.util.Locale
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.sin

object CyberVoicePlayer {

    @Volatile
    private var tts: TextToSpeech? = null

    @Volatile
    private var ttsReady = false

    @Volatile
    private var pendingLine: String? = null

    fun playStartupVoice(context: Context) {
        playArenaImpactAndWhoosh()
        speak(context.applicationContext, "JULIUS X!")
    }

    fun playPowerOnVoice(context: Context) {
        playArenaImpactAndWhoosh()
        speak(context.applicationContext, "JULIUS X, TRIGGER ARMED!")
    }

    private fun selectMaleAnnouncerVoice(engine: TextToSpeech) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.LOLLIPOP) return
        try {
            val voices = engine.voices ?: return
            val englishVoices = voices.filter {
                it.locale.language.equals("en", ignoreCase = true) && !it.isNetworkConnectionRequired
            }
            val maleKeys = listOf("iom", "iol", "enc", "tpd", "male", "deep", "en-us-x-iom", "en-gb-x-rjs", "en-gb-x-gbd")
            val femaleKeys = listOf("sfg", "tpf", "iob", "sfs", "female", "woman")
            var chosen: Voice? = englishVoices.firstOrNull { voice ->
                val n = voice.name.lowercase(Locale.US)
                maleKeys.any { n.contains(it) } && femaleKeys.none { n.contains(it) }
            }
            if (chosen == null) {
                chosen = englishVoices.firstOrNull { voice ->
                    val n = voice.name.lowercase(Locale.US)
                    femaleKeys.none { n.contains(it) }
                }
            }
            if (chosen != null) {
                engine.voice = chosen
            }
        } catch (_: Exception) {
        }
    }

    private fun speak(appContext: Context, phrase: String) {
        try {
            val engine = tts
            if (engine != null && ttsReady) {
                selectMaleAnnouncerVoice(engine)
                engine.setPitch(0.68f)
                engine.setSpeechRate(1.08f)
                engine.speak(phrase, TextToSpeech.QUEUE_FLUSH, null, "julius_x_voice")
                return
            }

            pendingLine = phrase
            if (tts == null) {
                tts = TextToSpeech(appContext) { status ->
                    if (status == TextToSpeech.SUCCESS) {
                        val active = tts ?: return@TextToSpeech
                        active.language = Locale.US
                        selectMaleAnnouncerVoice(active)
                        active.setPitch(0.68f)
                        active.setSpeechRate(1.08f)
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

    private fun playArenaImpactAndWhoosh() {
        val t = Thread {
            var track: AudioTrack? = null
            try {
                val sampleRate = 44100
                val durationSec = 0.46
                val numSamples = (sampleRate * durationSec).toInt()
                val buffer = ShortArray(numSamples)
                var subPhase = 0.0
                var whooshPhase = 0.0

                for (i in 0 until numSamples) {
                    val progress = i.toDouble() / numSamples
                    val subFreq = 125.0 - 89.0 * progress
                    subPhase += 2.0 * PI * subFreq / sampleRate
                    val subEnv = exp(-progress * 5.2)
                    val subVal = sin(subPhase) * subEnv * 0.65

                    val whooshFreq = 220.0 + 760.0 * progress * progress
                    whooshPhase += 2.0 * PI * whooshFreq / sampleRate
                    val whooshEnv = if (progress < 0.14) progress / 0.14 else exp(-(progress - 0.14) * 4.5)
                    val whooshVal = (sin(whooshPhase) + 0.35 * sin(whooshPhase * 1.98)) * whooshEnv * 0.24

                    val mixed = (subVal + whooshVal).coerceIn(-0.95, 0.95)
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
                Thread.sleep(500L)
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
