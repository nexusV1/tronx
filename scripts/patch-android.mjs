// Ajusta android/app/build.gradle después de `cap add android`:
//  - versionCode creciente (ver abajo) y versionName con la versión de package.json
//  - firma de release si Codemagic entrega un keystore (CM_KEYSTORE_PATH y relacionadas)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const file = "android/app/build.gradle";
let gradle = readFileSync(file, "utf8");
const pkg = JSON.parse(readFileSync("package.json", "utf8"));

// versionCode: siempre crece. Se calcula con los minutos desde 1970 (hoy ~29.7 millones; el máximo de Android es 2.100 millones),
// así una versión nueva siempre es mayor que la anterior aunque el contador de builds de Codemagic se reinicie.
// Si necesitás fijarlo a mano, definí la variable VERSION_CODE en Codemagic.
const fromEnv = parseInt(process.env.VERSION_CODE || "", 10);
const code = fromEnv > 0 ? fromEnv : Math.floor(Date.now() / 60000);

function must(re, replacement, label) {
  if (!re.test(gradle)) {
    console.error(`No se encontró "${label}" en ${file}. Revisá el script scripts/patch-android.mjs.`);
    process.exit(1);
  }
  gradle = gradle.replace(re, replacement);
}

must(/versionCode\s+\d+/, `versionCode ${code}`, "versionCode");
must(/versionName\s+"[^"]*"/, `versionName "${pkg.version}"`, "versionName");

if (process.env.CM_KEYSTORE_PATH) {
  const signing = `
    signingConfigs {
        release {
            storeFile file(System.getenv("CM_KEYSTORE_PATH"))
            storePassword System.getenv("CM_KEYSTORE_PASSWORD")
            keyAlias System.getenv("CM_KEY_ALIAS")
            keyPassword System.getenv("CM_KEY_PASSWORD")
        }
    }
`;
  must(/\n\s*buildTypes\s*\{/, `${signing}\n    buildTypes {`, "buildTypes");
  must(/(buildTypes\s*\{\s*release\s*\{)/, "$1\n            signingConfig signingConfigs.release", "buildTypes.release");
  console.log("Firma de release configurada.");
} else if (!process.env.ALLOW_UNSIGNED) {
  // Sin keystore el APK de release sale sin firma o con otra clave y Android rechaza la actualización: mejor cortar el build.
  console.error("Falta el keystore de Codemagic (CM_KEYSTORE_PATH): creá o asigná el keystore con la referencia tronx_keystore. Para compilar sin firma definí ALLOW_UNSIGNED=1.");
  process.exit(1);
}

writeFileSync(file, gradle);
console.log(`build.gradle actualizado: versionCode ${code}, versionName ${pkg.version}`);

// Sin copia de seguridad automática de Android: las notas (incluidas las cifradas) no deben salir de la app por el backup de Google.
try {
  let xml = readFileSync("android/app/src/main/AndroidManifest.xml", "utf8");
  if (/android:allowBackup="true"/.test(xml)) xml = xml.replace(/android:allowBackup="true"/, 'android:allowBackup="false"');
  else if (!/android:allowBackup=/.test(xml)) xml = xml.replace(/<application/, '<application android:allowBackup="false"');
  writeFileSync("android/app/src/main/AndroidManifest.xml", xml);
  console.log("allowBackup desactivado.");
} catch (e) {
  console.warn("No se pudo desactivar allowBackup:", e.message);
}

// Permisos para los recordatorios (notificaciones locales). `cap add android` crea el manifiesto desde cero en cada build.
const manifest = "android/app/src/main/AndroidManifest.xml";
try {
  let xml = readFileSync(manifest, "utf8");
  const perms = [
    "android.permission.POST_NOTIFICATIONS",
    "android.permission.SCHEDULE_EXACT_ALARM",
    "android.permission.RECEIVE_BOOT_COMPLETED",
    "android.permission.VIBRATE",
    "android.permission.CAMERA",
    "android.permission.USE_BIOMETRIC",
  ];
  const missing = perms.filter((p) => !xml.includes(`"${p}"`));
  if (missing.length) {
    const lines = missing.map((p) => `    <uses-permission android:name="${p}" />`).join("\n");
    if (!/<application[\s>]/.test(xml)) throw new Error("no se encontró <application>");
    const feat = xml.includes("android.hardware.camera") ? "" : `\n    <uses-feature android:name="android.hardware.camera" android:required="false" />`;
    xml = xml.replace(/(\s*)<application/, `\n${lines}${feat}\n$1<application`);
    writeFileSync(manifest, xml);
  }
  console.log("Permisos de notificaciones listos:", perms.join(", "));
} catch (e) {
  console.warn("No se pudieron agregar los permisos de notificaciones:", e.message);
}

// Regreso del inicio de sesión con Google del foro: Supabase vuelve a la app con el enlace com.tronx.notas://foro-auth?code=...
// El plugin App lo entrega a la web (appUrlOpen).
try {
  let xml = readFileSync(manifest, "utf8");
  if (!xml.includes('android:host="foro-auth"')) {
    const filter = `
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="com.tronx.notas" android:host="foro-auth" />
            </intent-filter>
        `;
    if (!/<\/activity>/.test(xml)) throw new Error("no se encontró </activity>");
    xml = xml.replace(/<\/activity>/, `${filter}</activity>`);
    writeFileSync(manifest, xml);
  }
  console.log("Enlace de retorno del foro listo.");
} catch (e) {
  console.warn("No se pudo preparar el enlace de retorno del foro:", e.message);
}

// Recibir texto desde otras apps ("Compartir" > Tronx), atajos del ícono y widget de inicio.
// MainActivity pasa a la web los textos compartidos y las acciones (nota, lista, dictar) por window.__tronxShared / window.__tronxActs,
// y expone TronxNative.setWidget(línea1, línea2) para que la web actualice el texto del widget.
try {
  let xml = readFileSync(manifest, "utf8");
  if (!xml.includes("android.intent.action.SEND")) {
    const filter = `
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="text/plain" />
            </intent-filter>
        `;
    if (!/<\/activity>/.test(xml)) throw new Error("no se encontró </activity>");
    xml = xml.replace(/<\/activity>/, `${filter}</activity>`);
  }
  if (!xml.includes("android.app.shortcuts")) {
    xml = xml.replace(/<\/activity>/, `    <meta-data android:name="android.app.shortcuts" android:resource="@xml/tronx_shortcuts" />\n        </activity>`);
  }
  if (!xml.includes("TronxWidget")) {
    if (!/<\/application>/.test(xml)) throw new Error("no se encontró </application>");
    xml = xml.replace(
      /<\/application>/,
      `    <receiver android:name=".TronxWidget" android:exported="true" android:label="Tronx">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/tronx_widget_info" />
        </receiver>
    </application>`
    );
  }
  writeFileSync(manifest, xml);

  const javaDir = "android/app/src/main/java/com/tronx/notas";
  const resDir = "android/app/src/main/res";
  mkdirSync(javaDir, { recursive: true });
  for (const d of ["xml", "layout", "drawable", "values"]) mkdirSync(`${resDir}/${d}`, { recursive: true });

  writeFileSync(
    `${javaDir}/MainActivity.java`,
    `package com.tronx.notas;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import com.getcapacitor.BridgeActivity;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    public static final String ACT_NOTE = "com.tronx.notas.NEW_NOTE";
    public static final String ACT_LIST = "com.tronx.notas.NEW_LIST";
    public static final String ACT_DICTATE = "com.tronx.notas.DICTATE";

    // Puente para que la web actualice el texto del widget.
    public static class TronxBridge {
        private final Context ctx;
        private final MainActivity act;
        TronxBridge(MainActivity a) { act = a; ctx = a.getApplicationContext(); }

        // Oculta el contenido en la lista de apps recientes (y bloquea las capturas de pantalla).
        @JavascriptInterface
        public void setSecure(final boolean on) {
            act.runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (on) act.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
                    else act.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
                }
            });
        }

        // Viaje del tren del evento de Navidad (texto JSON; vacío = sin viaje).
        @JavascriptInterface
        public void setTrain(String json) {
            TrainNotif.set(ctx, json);
        }

        @JavascriptInterface
        public void setWidget(String line1, String line2) {
            SharedPreferences sp = ctx.getSharedPreferences("tronx_widget", Context.MODE_PRIVATE);
            sp.edit().putString("l1", line1 == null ? "" : line1).putString("l2", line2 == null ? "" : line2).apply();
            AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
            int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, TronxWidget.class));
            if (ids != null && ids.length > 0) TronxWidget.paint(ctx, mgr, ids);
        }
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        try {
            getBridge().getWebView().addJavascriptInterface(new TronxBridge(this), "TronxNative");
        } catch (Exception ignored) {
        }
        handleIntent(getIntent());
    }

    // Al salir de la app aparece el aviso del tren; al volver desaparece.
    @Override
    public void onPause() {
        super.onPause();
        try {
            TrainNotif.show(getApplicationContext(), false);
        } catch (Exception ignored) {
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        try {
            TrainNotif.cancel(getApplicationContext());
        } catch (Exception ignored) {
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleIntent(intent);
    }

    // Pasa a la web el texto compartido o la acción pedida. Se reintenta unas veces porque en el arranque en frío la página todavía
    // puede estar cargando (la web ignora los repetidos por el id).
    private void handleIntent(Intent intent) {
        if (intent == null || intent.getAction() == null) return;
        String action = intent.getAction();
        final String js;
        final long id = System.currentTimeMillis();
        if (Intent.ACTION_SEND.equals(action)) {
            String text = intent.getStringExtra(Intent.EXTRA_TEXT);
            String subject = intent.getStringExtra(Intent.EXTRA_SUBJECT);
            setIntent(new Intent(Intent.ACTION_MAIN));
            if (text == null || text.trim().isEmpty()) return;
            js = "(function(){window.__tronxShared=window.__tronxShared||[];window.__tronxShared.push({id:" + id
                + ",t:" + JSONObject.quote(text) + ",s:" + JSONObject.quote(subject == null ? "" : subject)
                + "});window.dispatchEvent(new Event('tronxshare'));})();";
        } else if (ACT_NOTE.equals(action) || ACT_LIST.equals(action) || ACT_DICTATE.equals(action)) {
            String a = ACT_LIST.equals(action) ? "list" : (ACT_DICTATE.equals(action) ? "dictate" : "note");
            setIntent(new Intent(Intent.ACTION_MAIN));
            js = "(function(){window.__tronxActs=window.__tronxActs||[];window.__tronxActs.push({id:" + id + ",a:'" + a
                + "'});window.dispatchEvent(new Event('tronxact'));})();";
        } else {
            return;
        }
        final int[] delays = {600, 1800, 4000};
        for (final int d : delays) {
            getWindow().getDecorView().postDelayed(new Runnable() {
                @Override
                public void run() {
                    try {
                        getBridge().getWebView().evaluateJavascript(js, null);
                    } catch (Exception ignored) {
                    }
                }
            }, d);
        }
    }
}
`
  );

  writeFileSync(
    `${javaDir}/TronxWidget.java`,
    `package com.tronx.notas;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

public class TronxWidget extends AppWidgetProvider {
    private static PendingIntent open(Context c, int code, String action) {
        Intent i = new Intent(c, MainActivity.class);
        if (action != null) i.setAction(action);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void paint(Context c, AppWidgetManager mgr, int[] ids) {
        SharedPreferences sp = c.getSharedPreferences("tronx_widget", Context.MODE_PRIVATE);
        String l1 = sp.getString("l1", "");
        String l2 = sp.getString("l2", "");
        for (int id : ids) {
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_tronx);
            v.setTextViewText(R.id.w_l1, l1.isEmpty() ? "Tronx" : l1);
            v.setTextViewText(R.id.w_l2, l2);
            v.setOnClickPendingIntent(R.id.w_root, open(c, 10, null));
            v.setOnClickPendingIntent(R.id.w_note, open(c, 11, MainActivity.ACT_NOTE));
            v.setOnClickPendingIntent(R.id.w_list, open(c, 12, MainActivity.ACT_LIST));
            v.setOnClickPendingIntent(R.id.w_dict, open(c, 13, MainActivity.ACT_DICTATE));
            mgr.updateAppWidget(id, v);
        }
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager mgr, int[] ids) {
        paint(c, mgr, ids);
    }
}
`
  );

  writeFileSync(
    `${resDir}/layout/widget_tronx.xml`,
    `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/w_root"
    android:layout_width="match_parent" android:layout_height="match_parent"
    android:orientation="vertical" android:padding="12dp"
    android:background="@drawable/widget_bg">
    <TextView android:id="@+id/w_l1" android:layout_width="match_parent" android:layout_height="wrap_content"
        android:textColor="#FFFFFF" android:textSize="16sp" android:textStyle="bold" android:maxLines="1" android:ellipsize="end" />
    <TextView android:id="@+id/w_l2" android:layout_width="match_parent" android:layout_height="wrap_content"
        android:layout_marginTop="2dp" android:textColor="#B8B3D9" android:textSize="13sp" android:maxLines="2" android:ellipsize="end" />
    <LinearLayout android:layout_width="match_parent" android:layout_height="0dp" android:layout_weight="1"
        android:gravity="bottom" android:orientation="horizontal">
        <TextView android:id="@+id/w_note" android:layout_width="0dp" android:layout_height="40dp" android:layout_weight="1"
            android:gravity="center" android:text="Nota" android:textColor="#FFFFFF" android:textSize="14sp" android:background="@drawable/widget_btn" />
        <TextView android:id="@+id/w_list" android:layout_width="0dp" android:layout_height="40dp" android:layout_weight="1"
            android:layout_marginStart="6dp" android:gravity="center" android:text="Lista" android:textColor="#FFFFFF" android:textSize="14sp" android:background="@drawable/widget_btn" />
        <TextView android:id="@+id/w_dict" android:layout_width="0dp" android:layout_height="40dp" android:layout_weight="1"
            android:layout_marginStart="6dp" android:gravity="center" android:text="Dictar" android:textColor="#FFFFFF" android:textSize="14sp" android:background="@drawable/widget_btn" />
    </LinearLayout>
</LinearLayout>
`
  );
  writeFileSync(
    `${resDir}/drawable/widget_bg.xml`,
    `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#E6120F24" />
    <corners android:radius="20dp" />
</shape>
`
  );
  writeFileSync(
    `${resDir}/drawable/widget_btn.xml`,
    `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#FF4C3AA8" />
    <corners android:radius="14dp" />
</shape>
`
  );
  writeFileSync(
    `${resDir}/xml/tronx_widget_info.xml`,
    `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="250dp" android:minHeight="110dp"
    android:updatePeriodMillis="0"
    android:initialLayout="@layout/widget_tronx"
    android:resizeMode="horizontal|vertical"
    android:widgetCategory="home_screen" />
`
  );
  writeFileSync(
    `${resDir}/xml/tronx_shortcuts.xml`,
    `<?xml version="1.0" encoding="utf-8"?>
<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">
    <shortcut android:shortcutId="tronx_note" android:enabled="true" android:icon="@mipmap/ic_launcher"
        android:shortcutShortLabel="@string/tronx_sc_note" android:shortcutLongLabel="@string/tronx_sc_note_long">
        <intent android:action="com.tronx.notas.NEW_NOTE" android:targetPackage="com.tronx.notas" android:targetClass="com.tronx.notas.MainActivity" />
    </shortcut>
    <shortcut android:shortcutId="tronx_list" android:enabled="true" android:icon="@mipmap/ic_launcher"
        android:shortcutShortLabel="@string/tronx_sc_list" android:shortcutLongLabel="@string/tronx_sc_list_long">
        <intent android:action="com.tronx.notas.NEW_LIST" android:targetPackage="com.tronx.notas" android:targetClass="com.tronx.notas.MainActivity" />
    </shortcut>
    <shortcut android:shortcutId="tronx_dictate" android:enabled="true" android:icon="@mipmap/ic_launcher"
        android:shortcutShortLabel="@string/tronx_sc_dictate" android:shortcutLongLabel="@string/tronx_sc_dictate_long">
        <intent android:action="com.tronx.notas.DICTATE" android:targetPackage="com.tronx.notas" android:targetClass="com.tronx.notas.MainActivity" />
    </shortcut>
</shortcuts>
`
  );
  writeFileSync(
    `${resDir}/values/tronx_strings.xml`,
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="tronx_sc_note">Nueva nota</string>
    <string name="tronx_sc_note_long">Escribir una nota nueva</string>
    <string name="tronx_sc_list">Nueva lista</string>
    <string name="tronx_sc_list_long">Crear una lista de tareas</string>
    <string name="tronx_sc_dictate">Dictar</string>
    <string name="tronx_sc_dictate_long">Dictar una nota por voz</string>
</resources>
`
  );
  console.log("Recepción de texto compartido, atajos y widget listos.");
} catch (e) {
  console.warn("No se pudo preparar compartir, atajos o widget:", e.message);
}

// Aviso del Tren Expreso Polar fuera de la app: al salir de Tronx aparece una notificación con una línea (el punto avanza
// hacia la estación) y debajo la cuenta regresiva hh:mm:ss. Se actualiza sola con una alarma; al volver a la app desaparece.
try {
  let xml = readFileSync(manifest, "utf8");
  if (!xml.includes("TrainReceiver")) {
    if (!/<\/application>/.test(xml)) throw new Error("no se encontró </application>");
    xml = xml.replace(/<\/application>/, `    <receiver android:name=".TrainReceiver" android:exported="false" />\n    </application>`);
    writeFileSync(manifest, xml);
  }
  const javaDir = "android/app/src/main/java/com/tronx/notas";
  const resDir = "android/app/src/main/res";
  mkdirSync(javaDir, { recursive: true });
  mkdirSync(`${resDir}/layout`, { recursive: true });

  writeFileSync(
    `${javaDir}/TrainReceiver.java`,
    `package com.tronx.notas;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class TrainReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        try {
            TrainNotif.show(c.getApplicationContext(), true);
        } catch (Exception ignored) {
        }
    }
}
`
  );

  writeFileSync(
    `${javaDir}/TrainNotif.java`,
    `package com.tronx.notas;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.os.Build;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import java.util.Locale;
import org.json.JSONObject;

public class TrainNotif {
    static final String CH_GO = "tronx_train";
    static final String CH_END = "tronx_train_end";
    static final int ID_GO = 7101;
    static final int ID_END = 7102;
    static final String ACT_TICK = "com.tronx.notas.TRAIN_TICK";
    private static final String PREF = "tronx_train";

    // La web avisa del viaje en curso (o lo borra con un texto vacío).
    static void set(Context c, String json) {
        if (json == null || json.length() < 2) {
            clear(c);
            return;
        }
        try {
            JSONObject o = new JSONObject(json);
            c.getSharedPreferences(PREF, Context.MODE_PRIVATE).edit()
                .putLong("n0", o.getLong("n0"))
                .putFloat("p0", (float) o.getDouble("p0"))
                .putLong("end", o.getLong("end"))
                .putString("name", o.optString("name", "la estación"))
                .putBoolean("done", false)
                .apply();
        } catch (Exception e) {
            clear(c);
        }
    }

    static void clear(Context c) {
        c.getSharedPreferences(PREF, Context.MODE_PRIVATE).edit().clear().apply();
        cancel(c);
    }

    // Al volver a la app: quita el aviso y la alarma.
    static void cancel(Context c) {
        try {
            NotificationManagerCompat nm = NotificationManagerCompat.from(c);
            nm.cancel(ID_GO);
            nm.cancel(ID_END);
        } catch (Exception ignored) {
        }
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            if (am != null) am.cancel(tickIntent(c));
        } catch (Exception ignored) {
        }
    }

    private static PendingIntent tickIntent(Context c) {
        Intent i = new Intent(c, TrainReceiver.class);
        i.setAction(ACT_TICK);
        return PendingIntent.getBroadcast(c, 7103, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static PendingIntent open(Context c) {
        Intent i = new Intent(c, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, 7104, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void schedule(Context c, long at) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = tickIntent(c);
        try {
            if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } catch (Exception e) {
            try {
                am.set(AlarmManager.RTC_WAKEUP, at, pi);
            } catch (Exception ignored) {
            }
        }
    }

    private static void channels(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        NotificationChannel a = new NotificationChannel(CH_GO, "Viaje del tren", NotificationManager.IMPORTANCE_LOW);
        a.setDescription("Muestra el avance del Tren Expreso Polar cuando salís de la app");
        a.setShowBadge(false);
        nm.createNotificationChannel(a);
        NotificationChannel b = new NotificationChannel(CH_END, "Llegada del tren", NotificationManager.IMPORTANCE_DEFAULT);
        b.setDescription("Avisa cuando el Tren Expreso Polar llega a la estación");
        nm.createNotificationChannel(b);
    }

    private static String clock(long ms) {
        long s = Math.max(0L, ms / 1000L);
        return String.format(Locale.US, "%02d:%02d:%02d", s / 3600L, (s / 60L) % 60L, s % 60L);
    }

    // Línea con la estación al final y un punto que avanza.
    private static Bitmap track(float frac) {
        int w = 1100, h = 100;
        Bitmap bm = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(bm);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        float x0 = 34f, x1 = w - 56f, y = 56f;
        float x = x0 + (x1 - x0) * Math.max(0f, Math.min(1f, frac));
        p.setStrokeCap(Paint.Cap.ROUND);
        p.setStrokeWidth(9f);
        p.setStyle(Paint.Style.STROKE);
        p.setColor(0x66A8C4E8);
        cv.drawLine(x0, y, x1, y, p);
        p.setColor(0xFF4FA8FF);
        cv.drawLine(x0, y, x, y, p);
        p.setStyle(Paint.Style.FILL);
        p.setColor(0xFF9FB6D8);
        cv.drawCircle(x0, y, 9f, p);
        p.setColor(0xFFFFD56A);
        Path roof = new Path();
        roof.moveTo(x1 - 22f, y - 6f);
        roof.lineTo(x1, y - 30f);
        roof.lineTo(x1 + 22f, y - 6f);
        roof.close();
        cv.drawPath(roof, p);
        cv.drawRect(x1 - 15f, y - 6f, x1 + 15f, y + 18f, p);
        p.setColor(0xFF10234A);
        cv.drawRect(x1 - 4f, y + 4f, x1 + 4f, y + 18f, p);
        p.setColor(0x444FA8FF);
        cv.drawCircle(x, y, 27f, p);
        p.setColor(0xFFFFFFFF);
        cv.drawCircle(x, y, 16f, p);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(6f);
        p.setColor(0xFF4FA8FF);
        cv.drawCircle(x, y, 16f, p);
        return bm;
    }

    // Arma o actualiza el aviso. desdeAlarma = true cuando lo llama la alarma (ahí también avisa la llegada).
    static void show(Context c, boolean desdeAlarma) {
        SharedPreferences sp = c.getSharedPreferences(PREF, Context.MODE_PRIVATE);
        long end = sp.getLong("end", 0L);
        if (end <= 0L) return;
        long now = System.currentTimeMillis();
        String name = sp.getString("name", "la estación");
        channels(c);
        NotificationManagerCompat nm = NotificationManagerCompat.from(c);
        if (now >= end - 400L) {
            if (desdeAlarma && !sp.getBoolean("done", false)) {
                sp.edit().putBoolean("done", true).apply();
                nm.cancel(ID_GO);
                NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH_END)
                    .setSmallIcon(R.drawable.ic_stat_tronx)
                    .setContentTitle("¡El tren llegó!")
                    .setContentText("Llegó a " + name + ". Abrí el evento y reclamá tu premio.")
                    .setAutoCancel(true)
                    .setContentIntent(open(c))
                    .setPriority(NotificationCompat.PRIORITY_DEFAULT);
                try {
                    nm.notify(ID_END, b.build());
                } catch (SecurityException ignored) {
                }
            }
            return;
        }
        long n0 = sp.getLong("n0", now);
        float p0 = sp.getFloat("p0", 0f);
        double frac = p0 + (1.0 - p0) * (double) (now - n0) / (double) Math.max(1L, end - n0);
        long rem = end - now;
        RemoteViews rv = new RemoteViews(c.getPackageName(), R.layout.notif_train);
        rv.setTextViewText(R.id.nt_title, "Tren Expreso Polar · rumbo a " + name);
        rv.setImageViewBitmap(R.id.nt_track, track((float) frac));
        if (Build.VERSION.SDK_INT >= 24) {
            // El cronómetro cuenta solo hacia atrás; el formato completa los ceros para ver siempre hh:mm:ss.
            String fmt = rem < 3600000L ? "00:%s" : (rem < 36000000L ? "0%s" : "%s");
            rv.setViewVisibility(R.id.nt_txt, View.GONE);
            rv.setViewVisibility(R.id.nt_time, View.VISIBLE);
            rv.setChronometerCountDown(R.id.nt_time, true);
            rv.setChronometer(R.id.nt_time, SystemClock.elapsedRealtime() + rem, fmt, true);
        } else {
            rv.setViewVisibility(R.id.nt_time, View.GONE);
            rv.setViewVisibility(R.id.nt_txt, View.VISIBLE);
            rv.setTextViewText(R.id.nt_txt, clock(rem));
        }
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH_GO)
            .setSmallIcon(R.drawable.ic_stat_tronx)
            .setColor(0xFF4FA8FF)
            .setStyle(new NotificationCompat.DecoratedCustomViewStyle())
            .setCustomContentView(rv)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setContentIntent(open(c))
            .setPriority(NotificationCompat.PRIORITY_LOW);
        try {
            nm.notify(ID_GO, b.build());
        } catch (SecurityException ignored) {
        }
        long step = Math.max(30000L, Math.min(300000L, (end - n0) / 300L));
        long[] marks = {3600000L, 36000000L};
        for (long m : marks) if (rem > m) step = Math.min(step, rem - m + 1500L);
        step = Math.min(step, rem + 300L);
        schedule(c, now + Math.max(1000L, step));
    }
}
`
  );

  writeFileSync(
    `${resDir}/layout/notif_train.xml`,
    `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent" android:layout_height="wrap_content"
    android:orientation="vertical" android:paddingTop="2dp" android:paddingBottom="4dp">
    <TextView android:id="@+id/nt_title" android:layout_width="match_parent" android:layout_height="wrap_content"
        android:textAppearance="@style/TextAppearance.Compat.Notification.Title" android:maxLines="1" android:ellipsize="end" />
    <ImageView android:id="@+id/nt_track" android:layout_width="match_parent" android:layout_height="30dp"
        android:layout_marginTop="4dp" android:scaleType="fitCenter" android:contentDescription="@null" />
    <Chronometer android:id="@+id/nt_time" android:layout_width="match_parent" android:layout_height="wrap_content"
        android:gravity="center_horizontal" android:textSize="22sp" android:textStyle="bold"
        android:textAppearance="@style/TextAppearance.Compat.Notification.Title" />
    <TextView android:id="@+id/nt_txt" android:layout_width="match_parent" android:layout_height="wrap_content"
        android:gravity="center_horizontal" android:textSize="22sp" android:textStyle="bold" android:visibility="gone"
        android:textAppearance="@style/TextAppearance.Compat.Notification.Title" />
</LinearLayout>
`
  );
  console.log("Aviso del tren fuera de la app listo.");
} catch (e) {
  console.warn("No se pudo preparar el aviso del tren:", e.message);
}

// Ícono de las notificaciones: silueta blanca de una nota (Android lo pinta con el color de acento).
try {
  mkdirSync("android/app/src/main/res/drawable", { recursive: true });
  writeFileSync(
    "android/app/src/main/res/drawable/ic_stat_tronx.xml",
    `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#FFFFFFFF" android:fillType="evenOdd"
        android:pathData="M6,2h8l6,6v12a2,2 0 0,1 -2,2H6a2,2 0 0,1 -2,-2V4a2,2 0 0,1 2,-2zM7.5,11h9v1.5h-9zM7.5,14.5h9V16h-9zM7.5,7.5h4V9h-4z"/>
</vector>
`
  );
  console.log("Ícono de notificación creado.");
} catch (e) {
  console.warn("No se pudo crear el ícono de notificación:", e.message);
}
