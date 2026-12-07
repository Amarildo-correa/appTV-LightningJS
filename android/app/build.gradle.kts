plugins {
  alias(libs.plugins.android.application)
}

// O app web é o dist/ da raiz do repositório, empacotado nos assets do APK.
// `npm run android:build` gera o dist/ antes de chamar o Gradle.
val dist = rootProject.file("../dist")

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

  sourceSets.getByName("main").assets.directories.add(dist.path)
}

dependencies {
  implementation(libs.androidx.core.ktx)
  implementation(libs.androidx.activity.ktx)
  implementation(libs.androidx.webkit)
}

// Sem dist/ o APK abriria uma tela em branco: falha cedo, com a instrução.
val verificarDist by tasks.registering {
  val index = File(dist, "index.html")
  doFirst {
    check(index.exists()) { "dist/ não encontrado. Rode `npm run android:build` na raiz do repositório." }
  }
}
tasks.named("preBuild") { dependsOn(verificarDist) }
