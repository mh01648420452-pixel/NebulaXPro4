import type { AndroidProjectFile, MappingProfile, PerformanceConfig } from '../types/nebula';

export function buildAndroidProjectFiles(
  profiles: MappingProfile[],
  performance: PerformanceConfig
): AndroidProjectFile[] {
  const defaultProfilesJson = JSON.stringify(
    {
      schemaVersion: 1,
      app: 'NebulaXPro2',
      exportedAt: new Date().toISOString(),
      performanceDefaults: performance,
      profiles,
    },
    null,
    2
  );

  return [
    {
      path: 'settings.gradle.kts',
      language: 'gradle',
      category: 'Config',
      summary: 'Root Gradle project configuration declaring repositories and the :app module.',
      content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "NebulaXPro2"
include(":app")
`,
    },
    {
      path: 'build.gradle.kts',
      language: 'gradle',
      category: 'Config',
      summary: 'Top-level Gradle plugins for Android Gradle Plugin and Kotlin.',
      content: `plugins {
    id("com.android.application") version "8.7.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
`,
    },
    {
      path: 'gradle.properties',
      language: 'properties',
      category: 'Config',
      summary: 'Memory-friendly Gradle JVM defaults with AndroidX enabled.',
      content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.enableJetifier=false
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
    },
    {
      path: 'app/build.gradle.kts',
      language: 'gradle',
      category: 'Config',
      summary: 'Module Gradle script targeting API 35 (minSdk 26) with lean dependencies for 3GB RAM devices.',
      content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.nebulaxpro2.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.nebulaxpro2.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        debug {
            applicationIdSuffix = ".debug"
            isMinifyEnabled = false
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        viewBinding = true
    }
}

dependencies {
    // Lean dependency set chosen to minimize DEX & runtime RAM overhead on 3GB devices
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("androidx.constraintlayout:constraintlayout:2.2.0")
    implementation("androidx.recyclerview:recyclerview:1.3.2")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.fragment:fragment-ktx:1.8.5")

    testImplementation("junit:junit:4.13.2")
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
    androidTestImplementation("androidx.test.espresso:espresso-core:3.6.1")
}
`,
    },
    {
      path: 'app/proguard-rules.pro',
      language: 'properties',
      category: 'Config',
      summary: 'ProGuard keep rules for AccessibilityService and overlay entry points.',
      content: `-keep class com.nebulaxpro2.app.service.MappingAccessibilityService { *; }
-keep class com.nebulaxpro2.app.service.FloatingOverlayService { *; }
-keep class com.nebulaxpro2.app.model.** { *; }
`,
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      language: 'xml',
      category: 'Config',
      summary: 'Complete manifest with overlay, foreground service, accessibility service, and Android 11+ package queries.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Overlay floating control bar and mapping nodes over games -->
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <!-- Foreground service required while floating overlay is active -->
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <!-- Android 11+ package visibility for detecting supported games -->
    <queries>
        <package android:name="com.dts.freefireth" />
        <package android:name="com.dts.freefiremax" />
        <package android:name="com.tencent.ig" />
        <package android:name="com.activision.callofduty.shooter" />
        <package android:name="com.netease.newspike" />
        <package android:name="com.axlebolt.standoff2" />
        <intent>
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
        </intent>
    </queries>

    <application
        android:name=".NebulaApp"
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:largeHeap="false"
        android:supportsRtl="true"
        android:theme="@style/Theme.NebulaXPro2">

        <activity
            android:name=".ui.MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <activity
            android:name=".ui.MappingEditorActivity"
            android:exported="false"
            android:screenOrientation="sensorLandscape" />

        <!-- Floating overlay service managing the control bar and draggable key nodes -->
        <service
            android:name=".service.FloatingOverlayService"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="User-enabled floating game control mapping overlay" />
        </service>

        <!-- AccessibilityService dispatching user-configured touch gestures (no root required) -->
        <service
            android:name=".service.MappingAccessibilityService"
            android:exported="false"
            android:label="@string/accessibility_service_label"
            android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">
            <intent-filter>
                <action android:name="android.accessibilityservice.AccessibilityService" />
            </intent-filter>
            <meta-data
                android:name="android.accessibilityservice"
                android:resource="@xml/accessibility_service_config" />
        </service>

    </application>
</manifest>
`,
    },
    {
      path: 'app/src/main/res/xml/accessibility_service_config.xml',
      language: 'xml',
      category: 'Config',
      summary: 'Accessibility metadata enabling gesture dispatch and key event filtering without reading screen text.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagRequestFilterKeyEvents"
    android:canPerformGestures="true"
    android:canRequestFilterKeyEvents="true"
    android:canRetrieveWindowContent="false"
    android:description="@string/accessibility_service_description"
    android:notificationTimeout="50" />
`,
    },
    {
      path: 'app/src/main/java/com/nebulaxpro2/app/NebulaApp.kt',
      language: 'kotlin',
      category: 'Core',
      summary: 'Application entry point holding lightweight singleton repository and hardware profile monitor.',
      content: `package com.nebulaxpro2.app

import android.app.Application
import com.nebulaxpro2.app.engine.PerformanceMonitor
import com.nebulaxpro2.app.storage.ProfileRepository

class NebulaApp : Application() {

    lateinit var profileRepository: ProfileRepository
        private set

    lateinit var performanceMonitor: PerformanceMonitor
        private set

    override fun onCreate() {
        super.onCreate()
        profileRepository = ProfileRepository(this)
        performanceMonitor = PerformanceMonitor(this)
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nebulaxpro2/app/model/Models.kt',
      language: 'kotlin',
      category: 'Core',
      summary: 'Kotlin data models and zero-reflection org.json serialization helpers.',
      content: `package com.nebulaxpro2.app.model

import org.json.JSONArray
import org.json.JSONObject

enum class MappingNodeType(val wire: String) {
    WASD("wasd"),
    CAMERA("camera"),
    FIRE("fire"),
    SCOPE("scope"),
    JUMP("jump"),
    CROUCH("crouch"),
    RELOAD("reload"),
    PRONE("prone"),
    HEAL("heal"),
    CUSTOM("custom");

    companion object {
        fun fromWire(value: String): MappingNodeType =
            entries.firstOrNull { it.wire.equals(value, ignoreCase = true) } ?: CUSTOM
    }
}

enum class GestureMode(val wire: String) {
    TAP("tap"),
    HOLD("hold"),
    SWIPE("swipe"),
    JOYSTICK("joystick");

    companion object {
        fun fromWire(value: String): GestureMode =
            entries.firstOrNull { it.wire.equals(value, ignoreCase = true) } ?: TAP
    }
}

data class MappingNode(
    val id: String,
    val type: MappingNodeType,
    val label: String,
    val keyCode: String,
    val xPercent: Float,
    val yPercent: Float,
    val sizeDp: Float,
    val opacity: Float,
    val mode: GestureMode
) {
    fun toJson(): JSONObject = JSONObject().apply {
        put("id", id)
        put("type", type.wire)
        put("label", label)
        put("keyCode", keyCode)
        put("x", xPercent.toDouble())
        put("y", yPercent.toDouble())
        put("size", sizeDp.toDouble())
        put("opacity", opacity.toDouble())
        put("mode", mode.wire)
    }

    companion object {
        fun fromJson(obj: JSONObject): MappingNode = MappingNode(
            id = obj.getString("id"),
            type = MappingNodeType.fromWire(obj.optString("type", "custom")),
            label = obj.optString("label", "Key"),
            keyCode = obj.optString("keyCode", "K"),
            xPercent = obj.optDouble("x", 50.0).toFloat().coerceIn(0f, 100f),
            yPercent = obj.optDouble("y", 50.0).toFloat().coerceIn(0f, 100f),
            sizeDp = obj.optDouble("size", 52.0).toFloat().coerceIn(32f, 140f),
            opacity = obj.optDouble("opacity", 0.85).toFloat().coerceIn(0.2f, 1.0f),
            mode = GestureMode.fromWire(obj.optString("mode", "tap"))
        )
    }
}

data class MouseConfig(
    val overallSensitivity: Float = 1.25f,
    val sensitivityX: Float = 1.15f,
    val sensitivityY: Float = 1.42f,
    val dpi: Int = 900,
    val acceleration: Float = 0.18f,
    val responseRateHz: Int = 500,
    val cursorVisible: Boolean = false,
    val invertY: Boolean = false,
    val deadzonePx: Int = 2
) {
    fun toJson(): JSONObject = JSONObject().apply {
        put("overallSensitivity", overallSensitivity.toDouble())
        put("sensitivityX", sensitivityX.toDouble())
        put("sensitivityY", sensitivityY.toDouble())
        put("dpi", dpi)
        put("acceleration", acceleration.toDouble())
        put("responseRateHz", responseRateHz)
        put("cursorVisible", cursorVisible)
        put("invertY", invertY)
        put("deadzonePx", deadzonePx)
    }

    companion object {
        fun fromJson(obj: JSONObject): MouseConfig = MouseConfig(
            overallSensitivity = obj.optDouble("overallSensitivity", 1.2).toFloat(),
            sensitivityX = obj.optDouble("sensitivityX", 1.2).toFloat(),
            sensitivityY = obj.optDouble("sensitivityY", 1.2).toFloat(),
            dpi = obj.optInt("dpi", 800).coerceIn(400, 3200),
            acceleration = obj.optDouble("acceleration", 0.15).toFloat().coerceIn(0f, 1.5f),
            responseRateHz = obj.optInt("responseRateHz", 500),
            cursorVisible = obj.optBoolean("cursorVisible", false),
            invertY = obj.optBoolean("invertY", false),
            deadzonePx = obj.optInt("deadzonePx", 2).coerceIn(0, 12)
        )
    }
}

data class MappingProfile(
    val id: String,
    val name: String,
    val gameId: String,
    val description: String,
    val globalOpacity: Float,
    val mappingEnabled: Boolean,
    val mouse: MouseConfig,
    val nodes: List<MappingNode>
) {
    fun toJson(): JSONObject = JSONObject().apply {
        put("id", id)
        put("name", name)
        put("gameId", gameId)
        put("description", description)
        put("globalOpacity", globalOpacity.toDouble())
        put("mappingEnabled", mappingEnabled)
        put("mouse", mouse.toJson())
        put("nodes", JSONArray().apply { nodes.forEach { put(it.toJson()) } })
    }

    companion object {
        fun fromJson(obj: JSONObject): MappingProfile {
            val arr = obj.optJSONArray("nodes") ?: JSONArray()
            val list = ArrayList<MappingNode>(arr.length())
            for (i in 0 until arr.length()) {
                list.add(MappingNode.fromJson(arr.getJSONObject(i)))
            }
            return MappingProfile(
                id = obj.getString("id"),
                name = obj.optString("name", "Profile"),
                gameId = obj.optString("gameId", "game-freefire"),
                description = obj.optString("description", ""),
                globalOpacity = obj.optDouble("globalOpacity", 0.85).toFloat().coerceIn(0.2f, 1f),
                mappingEnabled = obj.optBoolean("mappingEnabled", true),
                mouse = obj.optJSONObject("mouse")?.let(MouseConfig::fromJson) ?: MouseConfig(),
                nodes = list
            )
        }
    }
}

data class GameEntry(
    val id: String,
    val name: String,
    val packageName: String,
    val isInstalled: Boolean,
    val activeProfileId: String
)

data class DeviceCapabilities(
    val totalRamMb: Long,
    val isLowRamDevice: Boolean,
    val maxSupportedRefreshHz: Int,
    val supportedRefreshRates: List<Int>
)
`,
    },
    {
      path: 'app/src/main/java/com/nebulaxpro2/app/storage/ProfileRepository.kt',
      language: 'kotlin',
      category: 'Core',
      summary: 'Persistent storage for game entries, mapping profiles, and JSON import/export.',
      content: `package com.nebulaxpro2.app.storage

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import com.nebulaxpro2.app.model.GameEntry
import com.nebulaxpro2.app.model.MappingProfile
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader

class ProfileRepository(private val context: Context) {

    private val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    @Volatile
    private var cachedProfiles: MutableList<MappingProfile>? = null

    fun loadProfiles(): List<MappingProfile> {
        cachedProfiles?.let { return it }
        val raw = prefs.getString(KEY_PROFILES, null)
        val parsed = if (raw.isNullOrBlank()) {
            loadDefaultAssetProfiles()
        } else {
            parseProfilesArray(raw)
        }
        cachedProfiles = parsed.toMutableList()
        return parsed
    }

    fun saveProfiles(profiles: List<MappingProfile>) {
        cachedProfiles = profiles.toMutableList()
        val array = JSONArray().apply { profiles.forEach { put(it.toJson()) } }
        prefs.edit().putString(KEY_PROFILES, array.toString()).apply()
    }

    fun saveOrUpdateProfile(profile: MappingProfile) {
        val current = loadProfiles().toMutableList()
        val index = current.indexOfFirst { it.id == profile.id }
        if (index >= 0) {
            current[index] = profile
        } else {
            current.add(profile)
        }
        saveProfiles(current)
    }

    fun getActiveProfileId(): String =
        prefs.getString(KEY_ACTIVE_PROFILE, loadProfiles().firstOrNull()?.id.orEmpty()).orEmpty()

    fun setActiveProfileId(id: String) {
        prefs.edit().putString(KEY_ACTIVE_PROFILE, id).apply()
    }

    fun getActiveProfile(): MappingProfile? {
        val profiles = loadProfiles()
        val targetId = getActiveProfileId()
        return profiles.firstOrNull { it.id == targetId } ?: profiles.firstOrNull()
    }

    fun getKnownGames(): List<GameEntry> {
        val savedPackages = prefs.getStringSet(KEY_CUSTOM_GAMES, emptySet()).orEmpty()
        val seeds = linkedMapOf(
            "com.dts.freefireth" to "Free Fire",
            "com.dts.freefiremax" to "Free Fire MAX",
            "com.tencent.ig" to "PUBG Mobile",
            "com.activision.callofduty.shooter" to "Call of Duty: Mobile"
        )
        savedPackages.forEach { entry ->
            val parts = entry.split("|", limit = 2)
            if (parts.size == 2) seeds[parts[0]] = parts[1]
        }

        return seeds.map { (pkg, label) ->
            GameEntry(
                id = "game-\${pkg.replace('.', '_')}",
                name = label,
                packageName = pkg,
                isInstalled = isPackageInstalled(pkg),
                activeProfileId = prefs.getString("profile_for_\$pkg", "").orEmpty()
                    .ifBlank { getActiveProfileId() }
            )
        }
    }

    fun addCustomGame(displayName: String, packageName: String) {
        val current = prefs.getStringSet(KEY_CUSTOM_GAMES, emptySet()).orEmpty().toMutableSet()
        current.add("\${packageName.trim()}|\${displayName.trim()}")
        prefs.edit().putStringSet(KEY_CUSTOM_GAMES, current).apply()
    }

    fun removeCustomGame(packageName: String) {
        val current = prefs.getStringSet(KEY_CUSTOM_GAMES, emptySet()).orEmpty()
            .filterNot { it.startsWith("\$packageName|") }
            .toSet()
        prefs.edit().putStringSet(KEY_CUSTOM_GAMES, current).apply()
    }

    fun launchGame(packageName: String): Boolean {
        val intent: Intent = context.packageManager.getLaunchIntentForPackage(packageName)
            ?: return false
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED)
        context.startActivity(intent)
        return true
    }

    fun exportProfilesJson(): String {
        val wrapper = JSONObject().apply {
            put("schemaVersion", 1)
            put("app", "NebulaXPro2")
            put("profiles", JSONArray().apply { loadProfiles().forEach { put(it.toJson()) } })
        }
        return wrapper.toString(2)
    }

    fun importProfilesFromUri(uri: Uri): Int {
        val text = context.contentResolver.openInputStream(uri)?.use { stream ->
            BufferedReader(InputStreamReader(stream)).readText()
        } ?: return 0
        val imported = parseProfilesPayload(text)
        if (imported.isNotEmpty()) {
            saveProfiles(imported)
            setActiveProfileId(imported.first().id)
        }
        return imported.size
    }

    fun resetToDefaults() {
        prefs.edit().remove(KEY_PROFILES).remove(KEY_ACTIVE_PROFILE).apply()
        cachedProfiles = null
        loadProfiles()
    }

    private fun isPackageInstalled(packageName: String): Boolean = try {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            context.packageManager.getPackageInfo(
                packageName,
                PackageManager.PackageInfoFlags.of(0)
            )
        } else {
            @Suppress("DEPRECATION")
            context.packageManager.getPackageInfo(packageName, 0)
        }
        true
    } catch (_: PackageManager.NameNotFoundException) {
        false
    }

    private fun loadDefaultAssetProfiles(): List<MappingProfile> = try {
        context.assets.open("default_profiles.json").bufferedReader().use { reader ->
            parseProfilesPayload(reader.readText())
        }
    } catch (_: Exception) {
        emptyList()
    }

    private fun parseProfilesPayload(raw: String): List<MappingProfile> {
        val trimmed = raw.trim()
        if (trimmed.startsWith("{")) {
            val obj = JSONObject(trimmed)
            return obj.optJSONArray("profiles")?.toString()?.let(::parseProfilesArray).orEmpty()
        }
        return parseProfilesArray(trimmed)
    }

    private fun parseProfilesArray(raw: String): List<MappingProfile> {
        val arr = JSONArray(raw)
        val out = ArrayList<MappingProfile>(arr.length())
        for (i in 0 until arr.length()) {
            out.add(MappingProfile.fromJson(arr.getJSONObject(i)))
        }
        return out
    }

    companion object {
        private const val PREFS_NAME = "nebulaxpro2_prefs"
        private const val KEY_PROFILES = "profiles_json"
        private const val KEY_ACTIVE_PROFILE = "active_profile_id"
        private const val KEY_CUSTOM_GAMES = "custom_games"
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nebulaxpro2/app/engine/PerformanceMonitor.kt',
      language: 'kotlin',
      category: 'Core',
      summary: 'Detects real display refresh modes (60/90/120/144Hz) and device RAM budget without faking metrics.',
      content: `package com.nebulaxpro2.app.engine

import android.app.ActivityManager
import android.content.Context
import android.hardware.display.DisplayManager
import android.os.Build
import android.view.Display
import com.nebulaxpro2.app.model.DeviceCapabilities
import kotlin.math.roundToInt

class PerformanceMonitor(private val context: Context) {

    fun queryCapabilities(): DeviceCapabilities {
        val am = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
        val memInfo = ActivityManager.MemoryInfo()
        am.getMemoryInfo(memInfo)
        val totalRamMb = memInfo.totalMem / (1024L * 1024L)
        val isLowRam = am.isLowRamDevice || totalRamMb <= 3600L

        val displayManager = context.getSystemService(Context.DISPLAY_SERVICE) as DisplayManager
        val display: Display? = displayManager.getDisplay(Display.DEFAULT_DISPLAY)
        val rates = if (display != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            display.supportedModes
                .map { it.refreshRate.roundToInt() }
                .filter { it >= 50 }
                .distinct()
                .sorted()
        } else {
            listOf(60)
        }

        val maxHz = rates.maxOrNull() ?: 60
        return DeviceCapabilities(
            totalRamMb = totalRamMb,
            isLowRamDevice = isLowRam,
            maxSupportedRefreshHz = maxHz,
            supportedRefreshRates = rates
        )
    }

    /**
     * Computes a safe AccessibilityService gesture dispatch interval
     * clamped to what the device display can realistically present.
     */
    fun recommendedIntervalMs(targetRefreshHz: Int, lowRamMode: Boolean): Long {
        val caps = queryCapabilities()
        val effectiveHz = targetRefreshHz.coerceAtMost(caps.maxSupportedRefreshHz)
        val frameMs = (1000f / effectiveHz.coerceAtLeast(60)).roundToInt().toLong()
        return if (lowRamMode) frameMs.coerceAtLeast(12L) else frameMs.coerceAtLeast(8L)
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nebulaxpro2/app/engine/InputMappingEngine.kt',
      language: 'kotlin',
      category: 'Core',
      summary: 'Low-allocation input engine translating keyboard WASD/action keys and mouse deltas into screen coordinates.',
      content: `package com.nebulaxpro2.app.engine

import android.view.KeyEvent
import com.nebulaxpro2.app.model.MappingNode
import com.nebulaxpro2.app.model.MappingNodeType
import com.nebulaxpro2.app.model.MappingProfile
import kotlin.math.abs
import kotlin.math.hypot
import kotlin.math.pow

data class ScaledDelta(val dx: Float, val dy: Float)

class InputMappingEngine {

    private var activeProfile: MappingProfile? = null
    private var screenWidthPx: Float = 1920f
    private var screenHeightPx: Float = 1080f

    // Pre-allocated key state set to minimize GC pauses on 3GB RAM devices
    private val heldKeys = HashSet<String>(16)

    fun updateProfile(profile: MappingProfile, widthPx: Int, heightPx: Int) {
        activeProfile = profile
        screenWidthPx = widthPx.coerceAtLeast(1).toFloat()
        screenHeightPx = heightPx.coerceAtLeast(1).toFloat()
    }

    fun resolveKeyLabel(keyCode: Int): String = when (keyCode) {
        KeyEvent.KEYCODE_SPACE -> "SPACE"
        KeyEvent.KEYCODE_SHIFT_LEFT, KeyEvent.KEYCODE_SHIFT_RIGHT -> "SHIFT"
        KeyEvent.KEYCODE_CTRL_LEFT, KeyEvent.KEYCODE_CTRL_RIGHT -> "CTRL"
        KeyEvent.KEYCODE_ALT_LEFT, KeyEvent.KEYCODE_ALT_RIGHT -> "ALT"
        KeyEvent.KEYCODE_TAB -> "TAB"
        KeyEvent.KEYCODE_ESCAPE -> "ESC"
        else -> KeyEvent.keyCodeToString(keyCode).removePrefix("KEYCODE_")
    }

    fun findNodeForKey(keyLabel: String): MappingNode? {
        val profile = activeProfile ?: return null
        if (!profile.mappingEnabled) return null
        return profile.nodes.firstOrNull { node ->
            node.type != MappingNodeType.WASD && node.keyCode.equals(keyLabel, ignoreCase = true)
        }
    }

    fun nodeCenterPx(node: MappingNode): Pair<Float, Float> {
        val x = (node.xPercent / 100f) * screenWidthPx
        val y = (node.yPercent / 100f) * screenHeightPx
        return x to y
    }

    fun onMovementKeyChanged(keyLabel: String, pressed: Boolean): Pair<Float, Float>? {
        val isWasd = keyLabel == "W" || keyLabel == "A" || keyLabel == "S" || keyLabel == "D"
        if (!isWasd) return null
        if (pressed) heldKeys.add(keyLabel) else heldKeys.remove(keyLabel)

        var vx = 0f
        var vy = 0f
        if (heldKeys.contains("A")) vx -= 1f
        if (heldKeys.contains("D")) vx += 1f
        if (heldKeys.contains("W")) vy -= 1f
        if (heldKeys.contains("S")) vy += 1f

        val len = hypot(vx, vy)
        if (len > 0f) {
            vx /= len
            vy /= len
        }
        return vx to vy
    }

    fun hasActiveMovement(): Boolean =
        heldKeys.contains("W") || heldKeys.contains("A") ||
            heldKeys.contains("S") || heldKeys.contains("D")

    fun computeCameraSwipeDelta(rawDx: Float, rawDy: Float): ScaledDelta {
        val mouse = activeProfile?.mouse ?: return ScaledDelta(0f, 0f)
        val mag = hypot(rawDx, rawDy)
        if (mag < mouse.deadzonePx) return ScaledDelta(0f, 0f)

        val dpiNorm = mouse.dpi / 800f
        val accelGain = if (mouse.acceleration > 0f) {
            1f + (mag / 40f).pow(1.15f) * mouse.acceleration * 0.35f
        } else {
            1f
        }

        val scaleX = mouse.overallSensitivity * mouse.sensitivityX * dpiNorm * accelGain
        val scaleY = mouse.overallSensitivity * mouse.sensitivityY * dpiNorm * accelGain
        val signedDy = if (mouse.invertY) -rawDy else rawDy

        val outX = (rawDx * scaleX).coerceIn(-screenWidthPx * 0.45f, screenWidthPx * 0.45f)
        val outY = (signedDy * scaleY).coerceIn(-screenHeightPx * 0.45f, screenHeightPx * 0.45f)
        return if (abs(outX) < 0.5f && abs(outY) < 0.5f) {
            ScaledDelta(0f, 0f)
        } else {
            ScaledDelta(outX, outY)
        }
    }

    fun clearKeys() {
        heldKeys.clear()
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nebulaxpro2/app/service/MappingAccessibilityService.kt',
      language: 'kotlin',
      category: 'Services',
      summary: 'Real AccessibilityService dispatching GestureDescription strokes cleanly without root or anti-cheat bypass.',
      content: `package com.nebulaxpro2.app.service

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.GestureDescription
import android.graphics.Path
import android.os.Handler
import android.os.Looper
import android.view.KeyEvent
import android.view.accessibility.AccessibilityEvent
import com.nebulaxpro2.app.NebulaApp
import com.nebulaxpro2.app.engine.InputMappingEngine
import com.nebulaxpro2.app.model.MappingNodeType
import java.util.concurrent.atomic.AtomicBoolean

class MappingAccessibilityService : AccessibilityService() {

    private val engine = InputMappingEngine()
    private val mainHandler = Handler(Looper.getMainLooper())
    private val isGestureInFlight = AtomicBoolean(false)

    @Volatile
    private var mappingActive = true

    override fun onServiceConnected() {
        super.onServiceConnected()
        instance = this
        reloadActiveProfile()
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        // Intentionally minimal: avoids heavy background event parsing on 3GB RAM devices.
    }

    override fun onInterrupt() {
        engine.clearKeys()
        isGestureInFlight.set(false)
    }

    override fun onDestroy() {
        engine.clearKeys()
        mainHandler.removeCallbacksAndMessages(null)
        instance = null
        super.onDestroy()
    }

    fun setMappingActive(active: Boolean) {
        mappingActive = active
        if (!active) engine.clearKeys()
    }

    fun reloadActiveProfile() {
        val app = application as NebulaApp
        val profile = app.profileRepository.getActiveProfile() ?: return
        val metrics = resources.displayMetrics
        engine.updateProfile(profile, metrics.widthPixels, metrics.heightPixels)
    }

    override fun onKeyEvent(event: KeyEvent): Boolean {
        if (!mappingActive) return false
        val label = engine.resolveKeyLabel(event.keyCode)

        // Check WASD directional vector movement
        val isDown = event.action == KeyEvent.ACTION_DOWN
        val isUp = event.action == KeyEvent.ACTION_UP
        if (isDown || isUp) {
            val vector = engine.onMovementKeyChanged(label, isDown)
            if (vector != null) {
                dispatchJoystickStep(vector.first, vector.second)
                return true
            }
        }

        if (isDown && event.repeatCount == 0) {
            val node = engine.findNodeForKey(label) ?: return false
            val (cx, cy) = engine.nodeCenterPx(node)
            dispatchTap(cx, cy, durationMs = 28L)
            return true
        }
        return false
    }

    fun dispatchTap(x: Float, y: Float, durationMs: Long = 28L) {
        val path = Path().apply { moveTo(x, y) }
        val stroke = GestureDescription.StrokeDescription(path, 0L, durationMs.coerceAtLeast(16L))
        val gesture = GestureDescription.Builder().addStroke(stroke).build()
        dispatchSafe(gesture)
    }

    fun dispatchCameraDelta(rawDx: Float, rawDy: Float) {
        if (!mappingActive || isGestureInFlight.get()) return
        val app = application as NebulaApp
        val profile = app.profileRepository.getActiveProfile() ?: return
        val cameraNode = profile.nodes.firstOrNull { it.type == MappingNodeType.CAMERA } ?: return
        val (anchorX, anchorY) = engine.nodeCenterPx(cameraNode)
        val delta = engine.computeCameraSwipeDelta(rawDx, rawDy)
        if (delta.dx == 0f && delta.dy == 0f) return

        val metrics = resources.displayMetrics
        val endX = (anchorX + delta.dx).coerceIn(24f, metrics.widthPixels - 24f)
        val endY = (anchorY + delta.dy).coerceIn(24f, metrics.heightPixels - 24f)

        val path = Path().apply {
            moveTo(anchorX, anchorY)
            lineTo(endX, endY)
        }
        val duration = app.performanceMonitor.recommendedIntervalMs(90, true).coerceAtLeast(12L)
        val stroke = GestureDescription.StrokeDescription(path, 0L, duration)
        dispatchSafe(GestureDescription.Builder().addStroke(stroke).build())
    }

    private fun dispatchJoystickStep(vx: Float, vy: Float) {
        if (vx == 0f && vy == 0f) return
        val app = application as NebulaApp
        val profile = app.profileRepository.getActiveProfile() ?: return
        val wasdNode = profile.nodes.firstOrNull { it.type == MappingNodeType.WASD } ?: return
        val (cx, cy) = engine.nodeCenterPx(wasdNode)
        val radiusPx = (wasdNode.sizeDp * resources.displayMetrics.density) * 0.42f
        val path = Path().apply {
            moveTo(cx, cy)
            lineTo(cx + vx * radiusPx, cy + vy * radiusPx)
        }
        val stroke = GestureDescription.StrokeDescription(path, 0L, 48L)
        dispatchSafe(GestureDescription.Builder().addStroke(stroke).build())
    }

    private fun dispatchSafe(gesture: GestureDescription) {
        if (!isGestureInFlight.compareAndSet(false, true)) return
        val accepted = dispatchGesture(
            gesture,
            object : GestureResultCallback() {
                override fun onCompleted(gestureDescription: GestureDescription?) {
                    isGestureInFlight.set(false)
                }

                override fun onCancelled(gestureDescription: GestureDescription?) {
                    isGestureInFlight.set(false)
                }
            },
            mainHandler
        )
        if (!accepted) {
            isGestureInFlight.set(false)
        }
    }

    companion object {
        @Volatile
        var instance: MappingAccessibilityService? = null
            private set

        fun isRunning(): Boolean = instance != null
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nebulaxpro2/app/service/FloatingOverlayService.kt',
      language: 'kotlin',
      category: 'Services',
      summary: 'Foreground overlay service displaying the draggable control bar and customizable mapping node overlays.',
      content: `package com.nebulaxpro2.app.service

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.graphics.PixelFormat
import android.os.Build
import android.os.IBinder
import android.provider.Settings
import android.view.Gravity
import android.view.LayoutInflater
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.ImageButton
import android.widget.TextView
import androidx.core.app.NotificationCompat
import com.nebulaxpro2.app.NebulaApp
import com.nebulaxpro2.app.R

class FloatingOverlayService : Service() {

    private lateinit var windowManager: WindowManager
    private var controlBarView: View? = null
    private var mappingEnabled = true

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
        startForegroundNotification()
        if (Settings.canDrawOverlays(this)) {
            attachFloatingControlBar()
        } else {
            stopSelf()
        }
    }

    override fun onDestroy() {
        controlBarView?.let { view ->
            runCatching { windowManager.removeView(view) }
        }
        controlBarView = null
        super.onDestroy()
    }

    private fun startForegroundNotification() {
        val channelId = "nebulaxpro2_overlay"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                getString(R.string.app_name),
                NotificationManager.IMPORTANCE_LOW
            )
            getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        }
        val notification: Notification = NotificationCompat.Builder(this, channelId)
            .setSmallIcon(android.R.drawable.ic_menu_compass)
            .setContentTitle(getString(R.string.overlay_notification_title))
            .setContentText(getString(R.string.overlay_notification_text))
            .setOngoing(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .build()
        startForeground(NOTIFICATION_ID, notification)
    }

    private fun attachFloatingControlBar() {
        val type = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            type,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = 24
            y = 140
        }

        val view = LayoutInflater.from(this).inflate(R.layout.overlay_control_panel, null)
        val statusText = view.findViewById<TextView>(R.id.tvOverlayState)
        val btnToggle = view.findViewById<ImageButton>(R.id.btnToggleMapping)
        val btnClose = view.findViewById<ImageButton>(R.id.btnCloseOverlay)

        val app = application as NebulaApp
        statusText.text = app.profileRepository.getActiveProfile()?.name ?: "Profile"

        btnToggle.setOnClickListener {
            mappingEnabled = !mappingEnabled
            MappingAccessibilityService.instance?.setMappingActive(mappingEnabled)
            statusText.alpha = if (mappingEnabled) 1f else 0.45f
        }

        btnClose.setOnClickListener {
            stopSelf()
        }

        // Smooth drag handling using raw coordinates
        var downX = 0f
        var downY = 0f
        var initialX = 0
        var initialY = 0
        view.setOnTouchListener { _, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    initialX = params.x
                    initialY = params.y
                    downX = event.rawX
                    downY = event.rawY
                    false
                }
                MotionEvent.ACTION_MOVE -> {
                    params.x = initialX + (event.rawX - downX).toInt()
                    params.y = initialY + (event.rawY - downY).toInt()
                    windowManager.updateViewLayout(view, params)
                    true
                }
                else -> false
            }
        }

        controlBarView = view
        windowManager.addView(view, params)
    }

    companion object {
        private const val NOTIFICATION_ID = 2048
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nebulaxpro2/app/ui/MainActivity.kt',
      language: 'kotlin',
      category: 'UI & Layouts',
      summary: 'Main gaming dashboard managing game library, permission checks, overlay toggle, and launch actions.',
      content: `package com.nebulaxpro2.app.ui

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import com.nebulaxpro2.app.NebulaApp
import com.nebulaxpro2.app.databinding.ActivityMainBinding
import com.nebulaxpro2.app.service.FloatingOverlayService
import com.nebulaxpro2.app.service.MappingAccessibilityService
import com.nebulaxpro2.app.ui.adapter.GameAdapter

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private lateinit var adapter: GameAdapter

    private val importProfileLauncher = registerForActivityResult(
        ActivityResultContracts.OpenDocument()
    ) { uri: Uri? ->
        if (uri != null) {
            val count = (application as NebulaApp).profileRepository.importProfilesFromUri(uri)
            Toast.makeText(this, "Imported \$count profile(s)", Toast.LENGTH_SHORT).show()
            refreshDashboard()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        adapter = GameAdapter(
            onLaunch = { game ->
                val repo = (application as NebulaApp).profileRepository
                if (!repo.launchGame(game.packageName)) {
                    Toast.makeText(this, "\${game.name} is not installed", Toast.LENGTH_SHORT).show()
                }
            },
            onEditMapping = { game ->
                startActivity(
                    Intent(this, MappingEditorActivity::class.java)
                        .putExtra("game_id", game.id)
                )
            }
        )

        binding.recyclerGames.layoutManager = LinearLayoutManager(this)
        binding.recyclerGames.adapter = adapter

        binding.btnToggleOverlay.setOnClickListener {
            if (!Settings.canDrawOverlays(this)) {
                startActivity(
                    Intent(
                        Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                        Uri.parse("package:\$packageName")
                    )
                )
                return@setOnClickListener
            }
            val intent = Intent(this, FloatingOverlayService::class.java)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                startForegroundService(intent)
            } else {
                startService(intent)
            }
        }

        binding.btnAccessibilitySettings.setOnClickListener {
            startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
        }

        binding.btnImportProfiles.setOnClickListener {
            importProfileLauncher.launch(arrayOf("application/json", "*/*"))
        }
    }

    override fun onResume() {
        super.onResume()
        refreshDashboard()
    }

    private fun refreshDashboard() {
        val app = application as NebulaApp
        val caps = app.performanceMonitor.queryCapabilities()
        val accessibilityReady = MappingAccessibilityService.isRunning()
        binding.tvHardwareSummary.text =
            "RAM: \${caps.totalRamMb} MB • Max \${caps.maxSupportedRefreshHz}Hz"
        binding.tvAccessibilityStatus.text =
            if (accessibilityReady) "Input service active" else "Enable accessibility service"
        adapter.submitList(app.profileRepository.getKnownGames())
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nebulaxpro2/app/ui/MappingEditorActivity.kt',
      language: 'kotlin',
      category: 'UI & Layouts',
      summary: 'Landscape mapping editor hosting draggable button placement and profile persistence.',
      content: `package com.nebulaxpro2.app.ui

import android.annotation.SuppressLint
import android.os.Bundle
import android.view.Gravity
import android.view.MotionEvent
import android.widget.FrameLayout
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.nebulaxpro2.app.NebulaApp
import com.nebulaxpro2.app.R
import com.nebulaxpro2.app.databinding.ActivityMappingEditorBinding
import com.nebulaxpro2.app.model.MappingNode
import com.nebulaxpro2.app.service.MappingAccessibilityService

class MappingEditorActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMappingEditorBinding
    private var workingNodes = mutableListOf<MappingNode>()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMappingEditorBinding.inflate(layoutInflater)
        setContentView(binding.root)

        val repo = (application as NebulaApp).profileRepository
        val profile = repo.getActiveProfile()
        if (profile == null) {
            finish()
            return
        }

        workingNodes = profile.nodes.toMutableList()
        binding.canvasRoot.post { renderNodes() }

        binding.btnSaveLayout.setOnClickListener {
            repo.saveOrUpdateProfile(profile.copy(nodes = workingNodes))
            MappingAccessibilityService.instance?.reloadActiveProfile()
            Toast.makeText(this, "Layout saved", Toast.LENGTH_SHORT).show()
            finish()
        }

        binding.btnCloseEditor.setOnClickListener { finish() }
    }

    @SuppressLint("ClickableViewAccessibility")
    private fun renderNodes() {
        val container = binding.canvasRoot
        container.removeAllViews()
        val width = container.width.toFloat().coerceAtLeast(1f)
        val height = container.height.toFloat().coerceAtLeast(1f)
        val density = resources.displayMetrics.density

        workingNodes.forEachIndexed { index, node ->
            val sizePx = (node.sizeDp * density).toInt()
            val view = TextView(this).apply {
                text = node.keyCode
                gravity = Gravity.CENTER
                setTextColor(getColor(R.color.nebula_text_primary))
                setBackgroundResource(R.drawable.bg_node_circle)
                alpha = node.opacity
            }

            val params = FrameLayout.LayoutParams(sizePx, sizePx).apply {
                leftMargin = ((node.xPercent / 100f) * width - sizePx / 2f).toInt()
                topMargin = ((node.yPercent / 100f) * height - sizePx / 2f).toInt()
            }

            var dx = 0f
            var dy = 0f
            view.setOnTouchListener { v, event ->
                when (event.action) {
                    MotionEvent.ACTION_DOWN -> {
                        dx = v.x - event.rawX
                        dy = v.y - event.rawY
                        true
                    }
                    MotionEvent.ACTION_MOVE -> {
                        val nextX = (event.rawX + dx).coerceIn(0f, width - sizePx)
                        val nextY = (event.rawY + dy).coerceIn(0f, height - sizePx)
                        v.x = nextX
                        v.y = nextY
                        val pctX = ((nextX + sizePx / 2f) / width) * 100f
                        val pctY = ((nextY + sizePx / 2f) / height) * 100f
                        workingNodes[index] = workingNodes[index].copy(
                            xPercent = pctX,
                            yPercent = pctY
                        )
                        true
                    }
                    else -> false
                }
            }
            container.addView(view, params)
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nebulaxpro2/app/ui/adapter/GameAdapter.kt',
      language: 'kotlin',
      category: 'UI & Layouts',
      summary: 'RecyclerView adapter displaying installed/detected games with launch and edit actions.',
      content: `package com.nebulaxpro2.app.ui.adapter

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.nebulaxpro2.app.databinding.ItemGameBinding
import com.nebulaxpro2.app.model.GameEntry

class GameAdapter(
    private val onLaunch: (GameEntry) -> Unit,
    private val onEditMapping: (GameEntry) -> Unit
) : RecyclerView.Adapter<GameAdapter.GameViewHolder>() {

    private var items: List<GameEntry> = emptyList()

    fun submitList(next: List<GameEntry>) {
        items = next
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): GameViewHolder {
        val binding = ItemGameBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        return GameViewHolder(binding)
    }

    override fun onBindViewHolder(holder: GameViewHolder, position: Int) {
        holder.bind(items[position])
    }

    override fun getItemCount(): Int = items.size

    inner class GameViewHolder(
        private val binding: ItemGameBinding
    ) : RecyclerView.ViewHolder(binding.root) {
        fun bind(game: GameEntry) {
            binding.tvGameName.text = game.name
            binding.tvPackageName.text = if (game.isInstalled) {
                "\${game.packageName} • Installed"
            } else {
                "\${game.packageName} • Not detected"
            }
            binding.btnLaunch.setOnClickListener { onLaunch(game) }
            binding.btnEditMap.setOnClickListener { onEditMapping(game) }
        }
    }
}
`,
    },
    {
      path: 'app/src/main/res/values/colors.xml',
      language: 'xml',
      category: 'UI & Layouts',
      summary: 'Dark gaming obsidian & electric blue color tokens.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="nebula_obsidian">#FF060911</color>
    <color name="nebula_surface">#FF0D1424</color>
    <color name="nebula_border">#FF1E293B</color>
    <color name="nebula_blue">#FF38BDF8</color>
    <color name="nebula_cobalt">#FF2563EB</color>
    <color name="nebula_text_primary">#FFF1F5F9</color>
    <color name="nebula_text_muted">#FF94A3B8</color>
</resources>
`,
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      language: 'xml',
      category: 'UI & Layouts',
      summary: 'App strings and accessibility disclosure copy.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">NebulaXPro2</string>
    <string name="accessibility_service_label">NebulaXPro2 Input Mapping</string>
    <string name="accessibility_service_description">Translates user-configured keyboard and mouse events into screen touch gestures for games you choose. Does not read screen text or bypass anti-cheat protections.</string>
    <string name="overlay_notification_title">NebulaXPro2 Overlay Active</string>
    <string name="overlay_notification_text">Floating mapping controls are ready.</string>
</resources>
`,
    },
    {
      path: 'app/src/main/res/values/themes.xml',
      language: 'xml',
      category: 'UI & Layouts',
      summary: 'Dark Material 3 theme matching the companion studio.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.NebulaXPro2" parent="Theme.Material3.Dark.NoActionBar">
        <item name="android:windowBackground">@color/nebula_obsidian</item>
        <item name="android:statusBarColor">@color/nebula_obsidian</item>
        <item name="android:navigationBarColor">@color/nebula_obsidian</item>
        <item name="colorPrimary">@color/nebula_cobalt</item>
        <item name="colorSecondary">@color/nebula_blue</item>
    </style>
</resources>
`,
    },
    {
      path: 'app/src/main/res/drawable/bg_node_circle.xml',
      language: 'xml',
      category: 'UI & Layouts',
      summary: 'Translucent neon-bordered circular drawable for mapping overlay buttons.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="#CC0D1424" />
    <stroke
        android:width="1.5dp"
        android:color="#FF38BDF8" />
</shape>
`,
    },
    {
      path: 'app/src/main/res/drawable/bg_panel_dark.xml',
      language: 'xml',
      category: 'UI & Layouts',
      summary: 'Rounded dark translucent floating control panel background.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#E60D1424" />
    <corners android:radius="14dp" />
    <stroke
        android:width="1dp"
        android:color="#5538BDF8" />
</shape>
`,
    },
    {
      path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
      language: 'xml',
      category: 'UI & Layouts',
      summary: 'Adaptive vector foreground icon for NebulaXPro2.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#FF38BDF8"
        android:pathData="M54,28 L76,42 L76,66 L54,80 L32,66 L32,42 Z" />
    <path
        android:fillColor="#FF060911"
        android:pathData="M54,39 L67,47 L67,61 L54,69 L41,61 L41,47 Z" />
    <path
        android:fillColor="#FF38BDF8"
        android:pathData="M54,48 L59,54 L54,60 L49,54 Z" />
</vector>
`,
    },
    {
      path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
      language: 'xml',
      category: 'UI & Layouts',
      summary: 'Adaptive launcher icon definition referencing NebulaXPro2 obsidian background and crosshair vector.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/nebula_obsidian" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
    },
    {
      path: 'app/src/main/res/layout/activity_main.xml',
      language: 'xml',
      category: 'UI & Layouts',
      summary: 'Dashboard XML layout with game library RecyclerView and overlay controls.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/nebula_obsidian"
    android:orientation="vertical"
    android:padding="20dp">

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="@string/app_name"
        android:textColor="@color/nebula_text_primary"
        android:textSize="24sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/tvHardwareSummary"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="4dp"
        android:textColor="@color/nebula_text_muted"
        android:textSize="13sp" />

    <TextView
        android:id="@+id/tvAccessibilityStatus"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="2dp"
        android:textColor="@color/nebula_blue"
        android:textSize="12sp" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="16dp"
        android:orientation="horizontal">

        <Button
            android:id="@+id/btnToggleOverlay"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:text="Start Overlay" />

        <Button
            android:id="@+id/btnAccessibilitySettings"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginStart="8dp"
            android:layout_weight="1"
            android:text="Permissions" />
    </LinearLayout>

    <Button
        android:id="@+id/btnImportProfiles"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:text="Import Profile JSON" />

    <androidx.recyclerview.widget.RecyclerView
        android:id="@+id/recyclerGames"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_marginTop="16dp"
        android:layout_weight="1" />
</LinearLayout>
`,
    },
    {
      path: 'app/src/main/res/layout/activity_mapping_editor.xml',
      language: 'xml',
      category: 'UI & Layouts',
      summary: 'Landscape overlay editor canvas with save and close toolbar.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/nebula_obsidian">

    <FrameLayout
        android:id="@+id/canvasRoot"
        android:layout_width="match_parent"
        android:layout_height="match_parent" />

    <LinearLayout
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_gravity="top|center_horizontal"
        android:layout_marginTop="16dp"
        android:background="@drawable/bg_panel_dark"
        android:orientation="horizontal"
        android:padding="8dp">

        <Button
            android:id="@+id/btnSaveLayout"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Save Layout" />

        <Button
            android:id="@+id/btnCloseEditor"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginStart="8dp"
            android:text="Close" />
    </LinearLayout>
</FrameLayout>
`,
    },
    {
      path: 'app/src/main/res/layout/overlay_control_panel.xml',
      language: 'xml',
      category: 'UI & Layouts',
      summary: 'Floating mini control panel displayed over active games.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    android:background="@drawable/bg_panel_dark"
    android:gravity="center_vertical"
    android:orientation="horizontal"
    android:padding="8dp">

    <TextView
        android:id="@+id/tvOverlayState"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:paddingStart="6dp"
        android:paddingEnd="10dp"
        android:text="NebulaXPro2"
        android:textColor="@color/nebula_text_primary"
        android:textSize="12sp"
        android:textStyle="bold" />

    <ImageButton
        android:id="@+id/btnToggleMapping"
        android:layout_width="36dp"
        android:layout_height="36dp"
        android:background="?attr/selectableItemBackgroundBorderless"
        android:contentDescription="Toggle Mapping"
        android:src="@android:drawable/ic_media_play" />

    <ImageButton
        android:id="@+id/btnCloseOverlay"
        android:layout_width="36dp"
        android:layout_height="36dp"
        android:background="?attr/selectableItemBackgroundBorderless"
        android:contentDescription="Close Overlay"
        android:src="@android:drawable/ic_menu_close_clear_cancel" />
</LinearLayout>
`,
    },
    {
      path: 'app/src/main/res/layout/item_game.xml',
      language: 'xml',
      category: 'UI & Layouts',
      summary: 'Game library row layout with Edit and Launch buttons.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_marginBottom="10dp"
    android:background="@drawable/bg_panel_dark"
    android:gravity="center_vertical"
    android:orientation="horizontal"
    android:padding="14dp">

    <LinearLayout
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_weight="1"
        android:orientation="vertical">

        <TextView
            android:id="@+id/tvGameName"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:textColor="@color/nebula_text_primary"
            android:textSize="16sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tvPackageName"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="2dp"
            android:textColor="@color/nebula_text_muted"
            android:textSize="12sp" />
    </LinearLayout>

    <Button
        android:id="@+id/btnEditMap"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Map" />

    <Button
        android:id="@+id/btnLaunch"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginStart="8dp"
        android:text="Play" />
</LinearLayout>
`,
    },
    {
      path: 'app/src/main/assets/default_profiles.json',
      language: 'json',
      category: 'Core',
      summary: 'Live-synced default profiles exported directly from your NebulaXPro2 studio workspace.',
      content: defaultProfilesJson,
    },
    {
      path: 'README.md',
      language: 'markdown',
      category: 'Docs',
      summary: 'Architecture guide, Android security limits, and Debug/Release APK build & ADB installation instructions.',
      content: `# NebulaXPro2 (Android Studio Kotlin Project)

NebulaXPro2 is a lightweight, non-root Android mouse & keyboard mapping application written in Kotlin using Android's official \`AccessibilityService\` gesture API and \`SYSTEM_ALERT_WINDOW\` floating overlay.

## Architecture Overview

- \`model/Models.kt\` — Pure Kotlin data classes + \`org.json\` serialization (zero reflection overhead for 3GB RAM devices).
- \`storage/ProfileRepository.kt\` — Persistent storage, Android 11+ game detection (\`<queries>\`), game launcher, and JSON import/export.
- \`engine/InputMappingEngine.kt\` — Pre-allocated WASD vector smoother, X/Y sensitivity + DPI + acceleration math.
- \`engine/PerformanceMonitor.kt\` — Reads real \`Display.supportedModes\` (60/90/120/144Hz) and \`ActivityManager.MemoryInfo\`.
- \`service/MappingAccessibilityService.kt\` — Dispatches user-configured \`GestureDescription\` strokes safely with automatic in-flight gating.
- \`service/FloatingOverlayService.kt\` — Draggable foreground control bar over games.
- \`ui/MainActivity.kt\` & \`ui/MappingEditorActivity.kt\` — Dark obsidian + electric blue gaming interface.

## Android Platform & Security Reality

- **No root required** and **no anti-cheat bypass** techniques.
- **No screen capture or text reading**: \`android:canRetrieveWindowContent="false"\`.
- **Refresh rates**: Gesture pacing is clamped to your physical screen's real supported modes (a 60Hz device cannot run at 120Hz/144Hz).
- **Camera lock limitations**: Standard non-root Android does not allow raw pointer capture while an unrelated third-party app owns focus. Swipe-based look works inside Accessibility gesture limits.
- **Online game policies**: Check each game's terms of service before using external input mapping tools.

## Requirements

- Android Studio Ladybug (2024.2+) or newer
- JDK 17
- Android SDK 35 (Build Tools 35.0.0)
- Device running Android 8.0 (API 26) or newer with at least 3GB RAM

## Opening & Building in Android Studio

1. Extract \`NebulaXPro2-Android.zip\`.
2. Open the extracted folder in **Android Studio**.
3. Wait for Gradle Sync to complete (let Android Studio generate the Gradle Wrapper if prompted, or run \`gradle wrapper\` locally).
4. Add a launcher icon under \`app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml\` if building for distribution.
5. Select your device or emulator and click **Run**.

## Command-Line APK Build Instructions

### Debug APK
\`\`\`bash
./gradlew assembleDebug
\`\`\`
Output: \`app/build/outputs/apk/debug/app-debug.apk\`

### Release APK (Signed)
1. Create a keystore:
\`\`\`bash
keytool -genkey -v -keystore nebulaxpro2.jks -keyalg RSA -keysize 2048 -validity 10000 -alias nebulaxpro2
\`\`\`
2. Configure \`signingConfigs.release\` inside \`app/build.gradle.kts\` (keep passwords in local env vars, never commit them).
3. Build release APK:
\`\`\`bash
./gradlew assembleRelease
\`\`\`
Output: \`app/build/outputs/apk/release/app-release.apk\`

### Install via ADB
\`\`\`bash
adb install -r app/build/outputs/apk/debug/app-debug.apk
\`\`\`

## Device Permission Setup

1. Launch **NebulaXPro2**.
2. Tap **Permissions** -> Enable **NebulaXPro2 Input Mapping** in Android Accessibility Settings.
3. Tap **Start Overlay** -> Grant **Display over other apps** permission.
4. Connect a USB OTG or Bluetooth mouse and keyboard.
5. Add or select **Free Fire** / **Free Fire MAX**, adjust layout in **Map**, save, and tap **Play**.

## 3GB RAM Tuning Tips

- \`android:largeHeap="false"\` keeps heap pressure predictable.
- Avoid blur/shadow shaders inside overlay views.
- Keep only active games in background memory before launching.
`,
    },
  ];
}
