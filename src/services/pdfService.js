import jsPDF from "jspdf";
import logoUrl from "../assets/logo.png";

export async function generateInspectionPDF({
  inspection,
  client,
  property,
}) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  let y = 16;

  // Logo corporativo
  try {
    const logoData = await imageUrlToDataUrl(logoUrl);
    doc.addImage(logoData, "PNG", 168, 8, 27, 27);
  } catch (error) {
    console.warn("No se pudo agregar el logo:", error);
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text("CYBER ELECTRIC", 15, y);

  y += 8;
  doc.setFontSize(12);
  doc.text("INFORME TÉCNICO ELÉCTRICO", 15, y);

  y += 9;
  doc.setDrawColor(20, 180, 220);
  doc.line(15, y, 195, y);
  y += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  y = addLine(doc, `Cliente: ${client?.name || "Sin cliente"}`, y);
  y = addLine(doc, `Empresa: ${client?.company || "-"}`, y);
  y = addLine(
    doc,
    `Propiedad: ${property?.name || property?.address || "-"}`,
    y
  );
  y = addLine(doc, `Dirección: ${property?.address || "-"}`, y);
  y = addLine(doc, `Fecha: ${inspection.date || "-"}`, y);
  y = addLine(doc, `Falla: ${inspection.fault || "-"}`, y);
  y = addLine(doc, `Riesgo: ${inspection.risk || "-"}`, y);

  y += 5;
  y = sectionTitle(doc, "MEDICIONES", y);

  const measurements = Object.entries(
    inspection.measurements || {}
  );

  if (!measurements.length) {
    y = addLine(doc, "Sin mediciones registradas.", y);
  } else {
    for (const [key, value] of measurements) {
      const unit = key.startsWith("Corriente") ? "A" : "V";
      y = addLine(doc, `${key}: ${value || "-"} ${unit}`, y);
    }
  }

  y += 4;
  y = sectionTitle(doc, "CHECKLIST", y);

  const checks = Object.keys(inspection.checks || {}).filter(
    (key) => inspection.checks[key]
  );

  if (!checks.length) {
    y = addLine(doc, "Sin ítems marcados.", y);
  } else {
    for (const item of checks) {
      y = addLine(doc, `- ${item}`, y);
    }
  }

  y += 4;
  y = sectionTitle(doc, "DIAGNÓSTICO", y);
  y = addWrappedText(doc, inspection.diagnosis || "-", y);

  y += 4;
  y = sectionTitle(doc, "RECOMENDACIONES", y);
  y = addWrappedText(
    doc,
    inspection.recommendations || "-",
    y
  );

  // Fotografías
  const photos = inspection.photos || [];

  if (photos.length) {
    doc.addPage();
    y = 16;
    y = sectionTitle(doc, "EVIDENCIA FOTOGRÁFICA", y);

    for (let index = 0; index < photos.length; index += 1) {
      const photo = photos[index];

      if (y > 190) {
        doc.addPage();
        y = 16;
      }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(
        `${index + 1}. ${photo.type || "Fotografía"}`,
        15,
        y
      );

      y += 6;

      try {
        const imageType = photo.dataUrl?.startsWith(
          "data:image/png"
        )
          ? "PNG"
          : "JPEG";

        doc.addImage(
          photo.dataUrl,
          imageType,
          15,
          y,
          85,
          64
        );

        y += 69;
      } catch (error) {
        console.warn("No se pudo insertar una fotografía:", error);
        y = addLine(
          doc,
          "[No se pudo insertar la fotografía]",
          y
        );
      }

      y = addWrappedText(
        doc,
        `Observación: ${
          photo.observation || "Sin observación."
        }`,
        y
      );

      y += 5;
    }
  }

  if (y > 250) {
    doc.addPage();
    y = 20;
  }

  y += 10;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(
    "Firma técnico: ______________________________",
    15,
    y
  );

  y += 14;
  doc.text(
    "Firma cliente: ______________________________",
    15,
    y
  );

  addFooters(doc);

  doc.save(
    `Informe_Cyber_Electric_${
      inspection.date || "inspeccion"
    }.pdf`
  );
}

async function imageUrlToDataUrl(url) {
  const response = await fetch(url);
  const blob = await response.blob();

  return await new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;

    reader.readAsDataURL(blob);
  });
}

function sectionTitle(doc, title, y) {
  if (y > 270) {
    doc.addPage();
    y = 16;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(title, 15, y);
  doc.line(15, y + 2, 195, y + 2);

  return y + 8;
}

function addLine(doc, text, y) {
  if (y > 280) {
    doc.addPage();
    y = 16;
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(String(text), 15, y);

  return y + 6;
}

function addWrappedText(doc, text, y) {
  const lines = doc.splitTextToSize(String(text), 180);

  for (const line of lines) {
    if (y > 280) {
      doc.addPage();
      y = 16;
    }

    doc.text(line, 15, y);
    y += 6;
  }

  return y;
}

function addFooters(doc) {
  const totalPages = doc.getNumberOfPages();

  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page);
    doc.setFontSize(8);
    doc.setTextColor(90);

    doc.text("Cyber Electric WorkApp", 15, 291);

    doc.text(
      `Página ${page} de ${totalPages}`,
      195,
      291,
      { align: "right" }
    );

    doc.setTextColor(0);
  }
}