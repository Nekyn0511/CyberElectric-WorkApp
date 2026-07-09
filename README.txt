CYBER ELECTRIC WORKAPP v0.1.1 ALPHA FIX

Esta versión corrige el problema de Capacitor:
- Usa capacitor.config.json en vez de capacitor.config.ts.
- No necesitas ejecutar cap init.
- Capacitor ya está configurado.

PRUEBA EN PC:
npm install
npm run dev

GENERAR APK:
npm install
npm run build
npm run android:add
npm run android:sync
npm run android:open

En Android Studio:
Build > Build Bundle(s) / APK(s) > Build APK(s)

El APK debug queda normalmente en:
android/app/build/outputs/apk/debug/app-debug.apk

Si ya habías probado la versión anterior:
usa esta carpeta nueva, no mezcles con la anterior.
