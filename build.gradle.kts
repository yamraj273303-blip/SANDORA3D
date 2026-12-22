plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Release signing comes ONLY from environment variables (never from source control).
val ksPath: String? = System.getenv("SANDORA_KEYSTORE_PATH")
val hasSigning = !ksPath.isNullOrBlank() && file(ksPath).exists()

android {
    namespace = "com.sandora.threed"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.sandora.threed"
        minSdk = 23
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"
    }

    signingConfigs {
        if (hasSigning) {
            create("release") {
                storeFile = file(ksPath!!)
                storePassword = System.getenv("SANDORA_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("SANDORA_KEY_ALIAS")
                keyPassword = System.getenv("SANDORA_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        debug {
            // DEBUG = Google official TEST ad ids only.
            manifestPlaceholders["admobAppId"] = "ca-app-pub-3940256099942544~3347511713"
            buildConfigField("boolean", "TEST_ADS", "true")
            buildConfigField("String", "ADMOB_BANNER", "\"ca-app-pub-3940256099942544/6300978111\"")
            buildConfigField("String", "ADMOB_INTERSTITIAL", "\"ca-app-pub-3940256099942544/1033173712\"")
            buildConfigField("String", "ADMOB_REWARDED", "\"ca-app-pub-3940256099942544/5224354917\"")
            buildConfigField("String", "ADMOB_APP_OPEN", "\"ca-app-pub-3940256099942544/3419835294\"")
        }
        release {
            // RELEASE = production ad ids only.
            manifestPlaceholders["admobAppId"] = "ca-app-pub-2758710571247206~2255368792"
            buildConfigField("boolean", "TEST_ADS", "false")
            buildConfigField("String", "ADMOB_BANNER", "\"ca-app-pub-2758710571247206/2223579200\"")
            buildConfigField("String", "ADMOB_INTERSTITIAL", "\"ca-app-pub-2758710571247206/4899356770\"")
            buildConfigField("String", "ADMOB_REWARDED", "\"ca-app-pub-2758710571247206/5885135384\"")
            buildConfigField("String", "ADMOB_APP_OPEN", "\"ca-app-pub-2758710571247206/3157386923\"")
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            if (hasSigning) signingConfig = signingConfigs.getByName("release")
        }
    }

    buildFeatures { buildConfig = true }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.core:core-splashscreen:1.0.1")
    implementation("androidx.webkit:webkit:1.11.0")
    implementation("androidx.lifecycle:lifecycle-process:2.8.4")
    implementation("com.google.android.gms:play-services-ads:23.3.0")
    implementation("com.google.android.ump:user-messaging-platform:2.2.0")
}

// Fail early with a clear message if the Three.js engine was not vendored (see README).
tasks.register("checkVendor") {
    doLast {
        val f = file("src/main/assets/www/vendor/three.module.js")
        if (!f.exists()) throw GradleException("Missing app/src/main/assets/www/vendor/three.module.js - run 'npm install && npm run vendor' first (CI does this automatically).")
    }
}
tasks.matching { it.name == "preBuild" }.configureEach { dependsOn("checkVendor") }
