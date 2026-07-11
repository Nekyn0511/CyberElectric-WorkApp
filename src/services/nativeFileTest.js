import { Capacitor } from "@capacitor/core";
import {
  Filesystem,
  Directory,
  Encoding,
} from "@capacitor/filesystem";
import { Share } from "@capacitor/share";

export async function testNativeFile() {
  try {
    const platform = Capacitor.getPlatform();

    alert(`Plataforma detectada: ${platform}`);

    if (platform !== "android") {
      throw new Error(
        "La aplicación no está ejecutándose como app Android nativa."
      );
    }

    const fileName = `prueba-cyber-${Date.now()}.txt`;

    const result = await Filesystem.writeFile({
      path: fileName,
      data: "Prueba de exportación Cyber Electric",
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });

    alert(`Archivo creado:\n${result.uri}`);

    await Share.share({
      title: "Prueba Cyber Electric",
      text: "Prueba del sistema para compartir archivos.",
      files: [result.uri],
      dialogTitle: "Compartir archivo de prueba",
    });

    return result.uri;
  } catch (error) {
    console.error("PRUEBA NATIVA FALLIDA:", error);

    alert(
      `Error de prueba:\n${error?.message || String(error)}`
    );

    throw error;
  }
}