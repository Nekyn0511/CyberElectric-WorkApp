import { Capacitor } from "@capacitor/core";
import {
  Filesystem,
  Directory,
} from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import jsPDF from "jspdf";
import logoUrl from "../assets/logo.png";

/**
 * Genera el informe PDF.
 * En navegador descarga el archivo.
 * En Android lo guarda temporalmente y abre el menú para compartirlo.
 */
export async function generateInspectionPDF({
  inspection,
  client,
  property,
}) {
  if (!inspection) {
    throw new Error(
      "No se recibieron los datos de la inspección."
    );
  }

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  let y = 16;

  // ==================================================
  // LOGO
  // ==================================================

  try {
    const logoData = await imageUrlToDataUrl(logoUrl);

    doc.addImage(
      logoData,
      detectImageType(logoData),
      168,
      8,
      27,
      27
    );
  } catch (error) {
    console.warn(
      "No se pudo agregar el logo al PDF:",
      error
    );
  }

  // ==================================================
  // ENCABEZADO
  // ==================================================

  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.setTextColor(0, 80, 120);
  doc.text("CYBER ELECTRIC", 15, y);

  y += 8;

  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text(
    "INFORME TÉCNICO ELÉCTRICO",
    15,
    y
  );

  y += 9;

  doc.setDrawColor(20, 180, 220);
  doc.setLineWidth(0.6);
  doc.line(15, y, 195, y);

  y += 8;

  // ==================================================
  // DATOS GENERALES
  // ==================================================

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  y = addLine(
    doc,
    `Cliente: ${client?.name || "Sin cliente"}`,
    y
  );

  y = addLine(
    doc,
    `Empresa: ${client?.company || "-"}`,
    y
  );

  y = addLine(
    doc,
    `Contacto: ${client?.phone || "-"}`,
    y
  );

  y = addLine(
    doc,
    `Propiedad: ${
      property?.name ||
      property?.address ||
      "-"
    }`,
    y
  );

  y = addLine(
    doc,
    `Dirección: ${property?.address || "-"}`,
    y
  );

  y = addLine(
    doc,
    `Fecha: ${inspection.date || "-"}`,
    y
  );

  y = addLine(
    doc,
    `Falla reportada: ${
      inspection.fault || "-"
    }`,
    y
  );

  y = addLine(
    doc,
    `Nivel de riesgo: ${
      inspection.risk || "-"
    }`,
    y
  );

  // ==================================================
  // ANÁLISIS AUTOMÁTICO
  // ==================================================

  if (inspection.analysis) {
    y += 5;
    y = sectionTitle(
      doc,
      "ANÁLISIS AUTOMÁTICO",
      y
    );

    y = addLine(
      doc,
      `Estado general: ${
        inspection.analysis.generalStatus || "-"
      }`,
      y
    );

    y = addLine(
      doc,
      `Índice referencial: ${
        inspection.analysis.health ?? "-"
      }/100`,
      y
    );

    const noLoadImbalance =
      inspection.analysis.lineNoLoadImbalance;

    if (noLoadImbalance?.value !== null) {
      y = addLine(
        doc,
        `Desbalance sin carga: ${noLoadImbalance.value}% — ${noLoadImbalance.label}`,
        y
      );
    }

    const loadImbalance =
      inspection.analysis.lineWithLoadImbalance;

    if (loadImbalance?.value !== null) {
      y = addLine(
        doc,
        `Desbalance con carga: ${loadImbalance.value}% — ${loadImbalance.label}`,
        y
      );
    }

    const currentImbalance =
      inspection.analysis.currentImbalance;

    if (currentImbalance?.value !== null) {
      y = addLine(
        doc,
        `Desbalance de corriente: ${currentImbalance.value}% — ${currentImbalance.label}`,
        y
      );
    }
  }

  // ==================================================
  // MEDICIONES
  // ==================================================

  y += 5;
  y = sectionTitle(doc, "MEDICIONES", y);

  const voltageRows =
    inspection.analysis?.voltageRows || [];

  if (voltageRows.length > 0) {
    for (const row of voltageRows) {
      y = ensureSpace(doc, y, 25);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text(
        `${row.name} — nominal ${row.nominal} V`,
        15,
        y
      );

      y += 6;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);

      y = addLine(
        doc,
        `Sin carga: ${
          row.noLoad || "-"
        } V — ${
          row.noLoadAnalysis?.label || "Sin dato"
        }`,
        y
      );

      y = addLine(
        doc,
        `Con carga: ${
          row.withLoad || "-"
        } V — ${
          row.withLoadAnalysis?.label ||
          "Sin dato"
        }`,
        y
      );

      if (row.dropAnalysis?.value !== null) {
        y = addLine(
          doc,
          `Caída calculada: ${row.dropAnalysis.value}% — ${row.dropAnalysis.label}`,
          y
        );
      }

      y += 2;
    }
  } else {
    const measurements = Object.entries(
      inspection.measurements || {}
    );

    if (measurements.length === 0) {
      y = addLine(
        doc,
        "Sin mediciones registradas.",
        y
      );
    } else {
      for (const [key, value] of measurements) {
        const unit = key
          .toLowerCase()
          .includes("corriente")
          ? "A"
          : "V";

        y = addLine(
          doc,
          `${key}: ${value || "-"} ${unit}`,
          y
        );
      }
    }
  }

  // ==================================================
  // CHECKLIST
  // ==================================================

  y += 4;
  y = sectionTitle(doc, "CHECKLIST", y);

  const checks = Object.keys(
    inspection.checks || {}
  ).filter(
    (key) => inspection.checks[key]
  );

  if (checks.length === 0) {
    y = addLine(
      doc,
      "Sin ítems marcados.",
      y
    );
  } else {
    for (const item of checks) {
      y = addLine(
        doc,
        `✓ ${item}`,
        y
      );
    }
  }

  // ==================================================
  // DIAGNÓSTICO
  // ==================================================

  y += 4;
  y = sectionTitle(doc, "DIAGNÓSTICO", y);

  y = addWrappedText(
    doc,
    inspection.diagnosis ||
      "Sin diagnóstico registrado.",
    y
  );

  // ==================================================
  // RECOMENDACIONES
  // ==================================================

  y += 4;
  y = sectionTitle(
    doc,
    "RECOMENDACIONES",
    y
  );

  y = addWrappedText(
    doc,
    inspection.recommendations ||
      "Sin recomendaciones registradas.",
    y
  );

  // ==================================================
  // FOTOGRAFÍAS
  // ==================================================

  const photos = inspection.photos || [];

  if (photos.length > 0) {
    doc.addPage();
    y = 16;

    y = sectionTitle(
      doc,
      "EVIDENCIA FOTOGRÁFICA",
      y
    );

    for (
      let index = 0;
      index < photos.length;
      index += 1
    ) {
      const photo = photos[index];

      y = ensureSpace(doc, y, 95);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);

      doc.text(
        `${index + 1}. ${
          photo.type || "Fotografía"
        }`,
        15,
        y
      );

      y += 6;

      try {
        if (!photo.dataUrl) {
          throw new Error(
            "La fotografía no tiene datos."
          );
        }

        const imageType =
          detectImageType(photo.dataUrl);

        const dimensions =
          calculateImageDimensions(
            photo.dataUrl,
            180,
            90
          );

        doc.addImage(
          photo.dataUrl,
          imageType,
          15,
          y,
          dimensions.width,
          dimensions.height,
          undefined,
          "FAST"
        );

        y += dimensions.height + 5;
      } catch (error) {
        console.warn(
          "No se pudo insertar una fotografía:",
          error
        );

        y = addLine(
          doc,
          "[No se pudo insertar esta fotografía]",
          y
        );
      }

      y = addWrappedText(
        doc,
        `Observación: ${
          photo.observation ||
          "Sin observación."
        }`,
        y
      );

      y += 7;
    }
  }

  // ==================================================
  // FIRMAS
  // ==================================================

  y = ensureSpace(doc, y, 45);
  y += 10;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  doc.text(
    "Firma técnico: ______________________________",
    15,
    y
  );

  y += 16;

  doc.text(
    "Firma cliente: ______________________________",
    15,
    y
  );

  // ==================================================
  // PIE DE PÁGINA
  // ==================================================

  addFooters(doc);

  // ==================================================
  // EXPORTACIÓN
  // ==================================================

  const safeDate =
    inspection.date || "inspeccion";

  const safeClient = sanitizeFileName(
    client?.name || "cliente"
  );

  const fileName =
    `Informe_Cyber_Electric_${safeClient}_${safeDate}_${Date.now()}.pdf`;

  if (!Capacitor.isNativePlatform()) {
    doc.save(fileName);

    return {
      success: true,
      platform: "web",
      fileName,
    };
  }

  try {
    console.log(
      "Iniciando exportación nativa del PDF..."
    );

    const dataUri =
      doc.output("datauristring");

    const commaIndex =
      dataUri.indexOf(",");

    if (commaIndex === -1) {
      throw new Error(
        "No fue posible convertir el PDF a Base64."
      );
    }

    const base64Data =
      dataUri.substring(commaIndex + 1);

    if (!base64Data) {
      throw new Error(
        "El PDF fue generado sin contenido."
      );
    }

    const savedFile =
      await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Cache,
        recursive: true,
      });

    console.log(
      "PDF temporal guardado:",
      savedFile.uri
    );

    const canShare =
      await Share.canShare();

    if (!canShare.value) {
      throw new Error(
        "Este dispositivo no permite compartir archivos."
      );
    }

    await Share.share({
      title:
        "Informe técnico Cyber Electric",
      text:
        "Informe técnico eléctrico generado por Cyber Electric.",
      files: [savedFile.uri],
      dialogTitle:
        "Compartir o guardar informe PDF",
    });

    return {
      success: true,
      platform: "android",
      fileName,
      uri: savedFile.uri,
    };
  } catch (error) {
    console.error(
      "ERROR AL EXPORTAR PDF:",
      error
    );

    alert(
      `No se pudo exportar el PDF.\n\n${
        error?.message ||
        String(error)
      }`
    );

    throw error;
  }
}

// ==================================================
// FUNCIONES AUXILIARES
// ==================================================

async function imageUrlToDataUrl(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `No se pudo cargar el logo: ${response.status}`
    );
  }

  const blob = await response.blob();

  return await new Promise(
    (resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () =>
        resolve(reader.result);

      reader.onerror = () =>
        reject(
          new Error(
            "No se pudo convertir el logo."
          )
        );

      reader.readAsDataURL(blob);
    }
  );
}

function detectImageType(dataUrl) {
  if (
    String(dataUrl).startsWith(
      "data:image/png"
    )
  ) {
    return "PNG";
  }

  if (
    String(dataUrl).startsWith(
      "data:image/webp"
    )
  ) {
    return "WEBP";
  }

  return "JPEG";
}

function calculateImageDimensions(
  dataUrl,
  maximumWidth,
  maximumHeight
) {
  // jsPDF mantiene mejor la estabilidad usando
  // dimensiones máximas constantes.
  // Las fotos comprimidas de la app conservan
  // una relación visual aceptable.

  return {
    width: maximumWidth,
    height: maximumHeight,
  };
}

function sectionTitle(doc, title, y) {
  y = ensureSpace(doc, y, 14);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(0, 80, 120);

  doc.text(title, 15, y);

  doc.setDrawColor(20, 180, 220);
  doc.line(15, y + 2, 195, y + 2);

  doc.setTextColor(0, 0, 0);

  return y + 8;
}

function addLine(doc, text, y) {
  y = ensureSpace(doc, y, 7);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);

  doc.text(
    String(text),
    15,
    y
  );

  return y + 6;
}

function addWrappedText(
  doc,
  text,
  y,
  width = 180
) {
  const lines = doc.splitTextToSize(
    String(text),
    width
  );

  for (const line of lines) {
    y = ensureSpace(doc, y, 7);

    doc.setFont(
      "helvetica",
      "normal"
    );

    doc.setFontSize(10);

    doc.text(line, 15, y);

    y += 6;
  }

  return y;
}

function ensureSpace(
  doc,
  y,
  requiredHeight
) {
  if (
    y + requiredHeight > 280
  ) {
    doc.addPage();

    return 16;
  }

  return y;
}

function addFooters(doc) {
  const totalPages =
    doc.getNumberOfPages();

  for (
    let page = 1;
    page <= totalPages;
    page += 1
  ) {
    doc.setPage(page);

    doc.setFont(
      "helvetica",
      "normal"
    );

    doc.setFontSize(8);
    doc.setTextColor(90, 90, 90);

    doc.text(
      "Cyber Electric WorkApp",
      15,
      291
    );

    doc.text(
      `Página ${page} de ${totalPages}`,
      195,
      291,
      {
        align: "right",
      }
    );

    doc.setTextColor(0, 0, 0);
  }
}

function sanitizeFileName(value) {
  return String(value)
    .normalize("NFD")
    .replace(
      /[\u0300-\u036f]/g,
      ""
    )
    .replace(
      /[^a-zA-Z0-9_-]/g,
      "_"
    )
    .replace(
      /_+/g,
      "_"
    )
    .slice(0, 40);
}