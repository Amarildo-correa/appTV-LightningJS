plugins {
  alias(libs.plugins.android.application)
}

// Endereço do Read on TV publicado pelo workflow .github/workflows/pages.yml.
val urlDoApp = "https://amarildo-correa.github.io/appTV-LightningJS/"

android {
  namespace = "br.com.readontv.tv"
  // Android 17, versão menor 2 (única API 37 instalada). Compose não é usado, mas o CLAUDE.md global fixa isto.
  compileSdk {
    version = release(37) { minorApiLevel = 2 }
  }

  defaultConfig {
    applicationId = "br.com.readontv.tv"
    // TV-PS (TV app quality): minSdk 31 ou menos para a Play aprovar o app para TV.
    minSdk = 31
    targetSdk = 37
    versionCode = 1
    versionName = "1.0"
    buildConfigField("String", "URL_APP", "\"$urlDoApp\"")
  }

  buildFeatures {
    buildConfig = true
  }

  buildTypes {
    release {
      isMinifyEnabled = true
      isShrinkResources = true
      proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
    }
  }

  compileOptions {
    sourceCompatibility = JavaVersion.VERSION_17
    targetCompatibility = JavaVersion.VERSION_17
  }
}

dependencies {
  implementation(libs.androidx.core.ktx)
  implementation(libs.androidx.activity.ktx)
  // Watch Next (Play Next) e a ponte página → app com origem restrita.
  implementation(libs.androidx.tvprovider)
  implementation(libs.androidx.webkit)
}
