package dev.pages.anykaraoke;

import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioPlaybackCaptureConfiguration;
import android.media.AudioRecord;
import android.media.AudioTrack;
import android.media.AudioManager;
import android.media.PlaybackParams;
import android.media.VolumeProvider;
import android.media.projection.MediaProjection;
import android.media.projection.MediaProjectionManager;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.IBinder;
import android.os.Handler;
import android.os.Looper;
import android.os.Process;
import android.util.Log;

public final class CaptureService extends Service {
    public static final String ACTION_START = "dev.pages.anykaraoke.START";
    public static final String ACTION_STOP = "dev.pages.anykaraoke.STOP";
    public static final String ACTION_SET_PITCH = "dev.pages.anykaraoke.SET_PITCH";
    public static final String ACTION_ADJUST_VOLUME = "dev.pages.anykaraoke.ADJUST_VOLUME";
    public static final String EXTRA_RESULT_CODE = "resultCode";
    public static final String EXTRA_RESULT_DATA = "resultData";
    public static final String EXTRA_SEMITONES = "semitones";
    public static final String EXTRA_VOLUME_DIRECTION = "volumeDirection";

    private static final String TAG = "AnyKaraokeCapture";
    private static final String CHANNEL_ID = "pitch_capture";
    private static final int NOTIFICATION_ID = 41;
    private static final int SAMPLE_RATE = 48000;
    private static final String STATE_PREFS = "capture_audio_state";
    private static final String KEY_MUTED_BY_APP = "music_muted_by_app";
    private static final String KEY_PROCESSED_VOLUME = "processed_volume";
    private static final int VOLUME_STEPS = 15;
    private static final int DEFAULT_PROCESSED_VOLUME = 8;

    private volatile boolean running;
    private volatile int semitones;
    private MediaProjection projection;
    private AudioRecord recorder;
    private AudioTrack output;
    private AudioManager audioManager;
    private boolean musicWasMuted;
    private boolean mutedOriginal;
    private int originalProcessedVolume;
    private boolean adjustedProcessedVolume;
    private boolean playbackParamsApplied;
    private Thread audioThread;
    private MediaSession mediaSession;
    private VolumeProvider volumeProvider;
    private int processedVolumeLevel;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final Runnable keepOriginalMuted = new Runnable() {
        @Override
        public void run() {
            if (!running || audioManager == null) return;
            if (!audioManager.isStreamMute(AudioManager.STREAM_MUSIC)) {
                audioManager.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_MUTE, 0);
            }
            mainHandler.postDelayed(this, 200);
        }
    };
    private final MediaProjection.Callback projectionCallback = new MediaProjection.Callback() {
        @Override
        public void onStop() {
            running = false;
            stopSelf();
        }
    };

    @Override
    public void onCreate() {
        super.onCreate();
        audioManager = getSystemService(AudioManager.class);
        createNotificationChannel();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null || intent.getAction() == null) return START_NOT_STICKY;
        switch (intent.getAction()) {
            case ACTION_START:
                semitones = intent.getIntExtra(EXTRA_SEMITONES, 0);
                startForeground(NOTIFICATION_ID, notification(getString(R.string.capture_preparing)));
                startCapture(intent);
                break;
            case ACTION_SET_PITCH:
                semitones = Math.max(-6, Math.min(6, intent.getIntExtra(EXTRA_SEMITONES, 0)));
                applyPitch();
                updateNotification();
                break;
            case ACTION_ADJUST_VOLUME:
                int direction = intent.getIntExtra(EXTRA_VOLUME_DIRECTION, 0);
                if (direction > 0) setProcessedVolume(processedVolumeLevel + 1);
                else if (direction < 0) setProcessedVolume(processedVolumeLevel - 1);
                break;
            case ACTION_STOP:
                stopCapture();
                stopSelf();
                break;
        }
        return START_NOT_STICKY;
    }

    private void startCapture(Intent intent) {
        if (running) return;
        int resultCode = intent.getIntExtra(EXTRA_RESULT_CODE, Activity.RESULT_CANCELED);
        Intent resultData = intent.getParcelableExtra(EXTRA_RESULT_DATA);
        MediaProjectionManager manager = getSystemService(MediaProjectionManager.class);
        projection = manager.getMediaProjection(resultCode, resultData);
        if (projection == null) {
            stopSelf();
            return;
        }
        projection.registerCallback(projectionCallback, new Handler(Looper.getMainLooper()));

        AudioPlaybackCaptureConfiguration captureConfig =
                new AudioPlaybackCaptureConfiguration.Builder(projection)
                        .addMatchingUid(Process.myUid())
                        .build();
        AudioFormat format = new AudioFormat.Builder()
                .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                .setSampleRate(SAMPLE_RATE)
                .setChannelMask(AudioFormat.CHANNEL_IN_STEREO)
                .build();
        int recordMin = AudioRecord.getMinBufferSize(SAMPLE_RATE, AudioFormat.CHANNEL_IN_STEREO, AudioFormat.ENCODING_PCM_16BIT);
        int playMin = AudioTrack.getMinBufferSize(SAMPLE_RATE, AudioFormat.CHANNEL_OUT_STEREO, AudioFormat.ENCODING_PCM_16BIT);
        int bufferSize = Math.max(16384, Math.max(recordMin, playMin) * 2);

        recorder = new AudioRecord.Builder()
                .setAudioFormat(format)
                .setBufferSizeInBytes(bufferSize)
                .setAudioPlaybackCaptureConfig(captureConfig)
                .build();
        AudioFormat outputFormat = new AudioFormat.Builder()
                .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                .setSampleRate(SAMPLE_RATE)
                .setChannelMask(AudioFormat.CHANNEL_OUT_STEREO)
                .build();
        AudioAttributes outputAttributes = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ASSISTANCE_ACCESSIBILITY)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                .setAllowedCapturePolicy(AudioAttributes.ALLOW_CAPTURE_BY_NONE)
                .build();
        output = new AudioTrack.Builder()
                .setAudioAttributes(outputAttributes)
                .setAudioFormat(outputFormat)
                .setBufferSizeInBytes(bufferSize)
                .setTransferMode(AudioTrack.MODE_STREAM)
                .build();
        matchProcessedVolumeToMedia();
        startVolumeSession();
        applyPitch();

        running = true;
        recorder.startRecording();
        suppressOriginalAudio();
        mainHandler.removeCallbacks(keepOriginalMuted);
        mainHandler.post(keepOriginalMuted);
        output.play();
        audioThread = new Thread(() -> copyAudio(bufferSize), "AnyKaraokeAudioPipe");
        audioThread.setPriority(Thread.MAX_PRIORITY);
        audioThread.start();
        updateNotification();
    }

    private void copyAudio(int bufferSize) {
        byte[] buffer = new byte[bufferSize];
        while (running) {
            int read = recorder.read(buffer, 0, buffer.length, AudioRecord.READ_BLOCKING);
            if (read > 0 && output != null) output.write(buffer, 0, read, AudioTrack.WRITE_BLOCKING);
            else if (read < 0) Log.w(TAG, "AudioRecord read error: " + read);
        }
    }

    private synchronized void applyPitch() {
        if (output == null || output.getState() != AudioTrack.STATE_INITIALIZED) return;
        // Keep the newly created track on Android's normal PCM path at the
        // original key. Some Samsung DeX audio stacks repeatedly disconnect a
        // WebView AAudio track when PlaybackParams is attached during capture,
        // even when both values are 1.0. PlaybackParams is only needed after an
        // actual pitch change has been requested.
        if (semitones == 0 && !playbackParamsApplied) return;
        float pitch = (float) Math.pow(2.0, semitones / 12.0);
        try {
            output.setPlaybackParams(new PlaybackParams()
                    .allowDefaults()
                    .setSpeed(1.0f)
                    .setPitch(pitch)
                    .setAudioFallbackMode(PlaybackParams.AUDIO_FALLBACK_MODE_FAIL));
            playbackParamsApplied = true;
        } catch (IllegalArgumentException error) {
            Log.e(TAG, "Device rejected pitch " + pitch, error);
        }
    }

    private void suppressOriginalAudio() {
        if (audioManager == null || mutedOriginal) return;
        musicWasMuted = audioManager.isStreamMute(AudioManager.STREAM_MUSIC);
        if (!musicWasMuted) {
            getSharedPreferences(STATE_PREFS, MODE_PRIVATE)
                    .edit().putBoolean(KEY_MUTED_BY_APP, true).apply();
            audioManager.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_MUTE, 0);
        }
        mutedOriginal = true;
    }

    private void matchProcessedVolumeToMedia() {
        if (audioManager == null || adjustedProcessedVolume) return;
        int mediaVolume = audioManager.getStreamVolume(AudioManager.STREAM_MUSIC);
        int mediaMax = Math.max(1, audioManager.getStreamMaxVolume(AudioManager.STREAM_MUSIC));
        int processedMax = Math.max(1, audioManager.getStreamMaxVolume(AudioManager.STREAM_ACCESSIBILITY));
        originalProcessedVolume = audioManager.getStreamVolume(AudioManager.STREAM_ACCESSIBILITY);
        SharedPreferences state = getSharedPreferences(STATE_PREFS, MODE_PRIVATE);
        int savedVolume = state.getInt(KEY_PROCESSED_VOLUME, DEFAULT_PROCESSED_VOLUME);
        // Samsung reports STREAM_MUSIC as zero while it is muted, even though its
        // last audible volume is still nonzero. This can remain after a process is
        // killed or an APK is replaced. Never turn that stale mute into a silent
        // processed track; use the last processed level instead.
        processedVolumeLevel = mediaVolume > 0
                ? Math.round((mediaVolume / (float) mediaMax) * VOLUME_STEPS)
                : savedVolume;
        try {
            audioManager.setStreamVolume(
                    AudioManager.STREAM_ACCESSIBILITY, processedMax, 0);
            adjustedProcessedVolume = true;
        } catch (SecurityException error) {
            Log.w(TAG, "Could not set fixed processed volume", error);
        }
    }

    private void startVolumeSession() {
        mediaSession = new MediaSession(this, "AnyKaraokePitchVolume");
        volumeProvider = new VolumeProvider(
                VolumeProvider.VOLUME_CONTROL_ABSOLUTE, VOLUME_STEPS, processedVolumeLevel) {
            @Override
            public void onAdjustVolume(int direction) {
                if (direction == AudioManager.ADJUST_RAISE) setProcessedVolume(processedVolumeLevel + 1);
                else if (direction == AudioManager.ADJUST_LOWER) setProcessedVolume(processedVolumeLevel - 1);
                else if (direction == AudioManager.ADJUST_MUTE) setProcessedVolume(0);
                else if (direction == AudioManager.ADJUST_TOGGLE_MUTE) {
                    setProcessedVolume(processedVolumeLevel == 0 ? 8 : 0);
                }
            }

            @Override
            public void onSetVolumeTo(int volume) {
                setProcessedVolume(volume);
            }
        };
        mediaSession.setPlaybackToRemote(volumeProvider);
        mediaSession.setPlaybackState(new PlaybackState.Builder()
                .setState(PlaybackState.STATE_PLAYING, PlaybackState.PLAYBACK_POSITION_UNKNOWN, 1f)
                .build());
        mediaSession.setActive(true);
        setProcessedVolume(processedVolumeLevel);
    }

    private synchronized void setProcessedVolume(int level) {
        processedVolumeLevel = Math.max(0, Math.min(VOLUME_STEPS, level));
        getSharedPreferences(STATE_PREFS, MODE_PRIVATE)
                .edit().putInt(KEY_PROCESSED_VOLUME, processedVolumeLevel).apply();
        if (volumeProvider != null && volumeProvider.getCurrentVolume() != processedVolumeLevel) {
            volumeProvider.setCurrentVolume(processedVolumeLevel);
        }
        if (output != null) output.setVolume(processedVolumeLevel / (float) VOLUME_STEPS);
    }

    private void stopVolumeSession() {
        if (mediaSession == null) return;
        mediaSession.setActive(false);
        mediaSession.release();
        mediaSession = null;
        volumeProvider = null;
    }

    private void restoreProcessedVolume() {
        if (audioManager == null || !adjustedProcessedVolume) return;
        try {
            audioManager.setStreamVolume(
                    AudioManager.STREAM_ACCESSIBILITY, originalProcessedVolume, 0);
        } catch (SecurityException error) {
            Log.w(TAG, "Could not restore processed volume", error);
        }
        adjustedProcessedVolume = false;
    }

    private void restoreOriginalAudio() {
        if (audioManager == null || !mutedOriginal) return;
        if (!musicWasMuted) {
            audioManager.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_UNMUTE, 0);
            getSharedPreferences(STATE_PREFS, MODE_PRIVATE)
                    .edit().putBoolean(KEY_MUTED_BY_APP, false).apply();
        }
        mutedOriginal = false;
    }

    public static void restoreStaleOriginalMute(Context context) {
        SharedPreferences state = context.getSharedPreferences(STATE_PREFS, MODE_PRIVATE);
        if (!state.getBoolean(KEY_MUTED_BY_APP, false)) return;
        AudioManager manager = context.getSystemService(AudioManager.class);
        if (manager != null) {
            manager.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_UNMUTE, 0);
        }
        state.edit().putBoolean(KEY_MUTED_BY_APP, false).apply();
    }

    private void stopCapture() {
        running = false;
        mainHandler.removeCallbacks(keepOriginalMuted);
        stopVolumeSession();
        if (recorder != null) {
            try { recorder.stop(); } catch (IllegalStateException ignored) { }
        }
        if (audioThread != null) {
            audioThread.interrupt();
            try { audioThread.join(500); } catch (InterruptedException ignored) { }
        }
        if (output != null) {
            try { output.stop(); } catch (IllegalStateException ignored) { }
            output.release();
            output = null;
            playbackParamsApplied = false;
        }
        if (recorder != null) {
            recorder.release();
            recorder = null;
        }
        if (projection != null) {
            projection.unregisterCallback(projectionCallback);
            projection.stop();
            projection = null;
        }
        restoreOriginalAudio();
        restoreProcessedVolume();
        stopForeground(STOP_FOREGROUND_REMOVE);
    }

    private void createNotificationChannel() {
        NotificationChannel channel = new NotificationChannel(CHANNEL_ID, getString(R.string.notification_channel_name), NotificationManager.IMPORTANCE_LOW);
        channel.setDescription(getString(R.string.notification_channel_description));
        getSystemService(NotificationManager.class).createNotificationChannel(channel);
    }

    private Notification notification(String text) {
        PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        return new Notification.Builder(this, CHANNEL_ID)
                .setSmallIcon(android.R.drawable.ic_media_play)
                .setContentTitle(getString(R.string.notification_title))
                .setContentText(text)
                .setContentIntent(open)
                .setOngoing(true)
                .setColor(Color.rgb(252, 52, 92))
                .build();
    }

    private void updateNotification() {
        String key = semitones > 0 ? "+" + semitones : String.valueOf(semitones);
        getSystemService(NotificationManager.class).notify(NOTIFICATION_ID, notification(getString(R.string.processing_status, key)));
    }

    @Override
    public void onDestroy() {
        stopCapture();
        super.onDestroy();
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        stopCapture();
        stopSelf();
        super.onTaskRemoved(rootIntent);
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
