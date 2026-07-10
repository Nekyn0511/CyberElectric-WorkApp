import React, { useState } from "react";
import { Download, Eye, FileText, Image as ImageIcon } from "lucide-react";
import { generateInspectionPDF } from "../services/pdfService";

export default function History({
  clients = [],
  properties = [],
  inspections = [],
}) {
  const [selectedInspection, setSelectedInspection] = useState(null);

  const getClient = (id) =>
    clients.find((client) => client.id === id);

  const getProperty = (id) =>
    properties.find((property) => property.id === id);

  async function exportPDF(inspection) {
    try {
      await generateInspectionPDF({
        inspection,
        client: getClient(inspection.clientId),
        property: getProperty(inspection.propertyId),
      });
    } catch (error) {
      console.error("Error generando PDF:", error);
      alert("No se pudo generar el PDF. Revisa la consola.");
    }
  }

  return (
    <section className="screen">
      <header className="simpleHeader">
        <FileText />

        <div>
          <h2>Historial</h2>
          <p>Inspecciones guardadas</p>
        </div>
      </header>

      {inspections.length === 0 && (
        <div className="panel">
          No existen inspecciones guardadas.
        </div>
      )}

      {inspections.map((inspection) => {
        const client = getClient(inspection.clientId);
        const property = getProperty(inspection.propertyId);

        return (
          <article className="historyCard" key={inspection.id}>
            <div className="historyHeader">
              <div>
                <b>{client?.name || "Sin cliente"}</b>

                <span>
                  {property?.name ||
                    property?.address ||
                    "Sin propiedad"}
                </span>
              </div>

              <strong>{inspection.risk || "Sin riesgo"}</strong>
            </div>

            <div className="historyInfo">
              <p>
                <b>Fecha:</b> {inspection.date || "-"}
              </p>

              <p>
                <b>Falla:</b> {inspection.fault || "-"}
              </p>

              <p>
                <ImageIcon />
                Fotografías: {inspection.photos?.length || 0}
              </p>
            </div>

            <div className="historyActions">
              <button
                className="secondaryButton"
                onClick={() => setSelectedInspection(inspection)}
              >
                <Eye />
                Ver informe
              </button>

              <button onClick={() => exportPDF(inspection)}>
                <Download />
                Exportar PDF
              </button>
            </div>
          </article>
        );
      })}

      {selectedInspection && (
        <div className="reportOverlay">
          <div className="reportPreview">
            <div className="reportPreviewHeader">
              <div>
                <h2>Informe técnico</h2>
                <p>
                  {getClient(selectedInspection.clientId)?.name ||
                    "Sin cliente"}
                </p>
              </div>

              <button
                className="closeButton"
                onClick={() => setSelectedInspection(null)}
              >
                ×
              </button>
            </div>

            <PreviewSection title="Datos generales">
              <p>
                <b>Propiedad:</b>{" "}
                {getProperty(selectedInspection.propertyId)?.name ||
                  getProperty(selectedInspection.propertyId)?.address ||
                  "-"}
              </p>

              <p>
                <b>Fecha:</b> {selectedInspection.date || "-"}
              </p>

              <p>
                <b>Falla:</b> {selectedInspection.fault || "-"}
              </p>

              <p>
                <b>Riesgo:</b> {selectedInspection.risk || "-"}
              </p>
            </PreviewSection>

            <PreviewSection title="Mediciones">
              <div className="previewMeasurements">
                {Object.entries(
                  selectedInspection.measurements || {}
                ).map(([key, value]) => (
                  <div key={key}>
                    <span>{key}</span>
                    <b>{value || "-"}</b>
                  </div>
                ))}
              </div>
            </PreviewSection>

            <PreviewSection title="Diagnóstico">
              <p>
                {selectedInspection.diagnosis ||
                  "Sin diagnóstico registrado."}
              </p>
            </PreviewSection>

            <PreviewSection title="Recomendaciones">
              <p>
                {selectedInspection.recommendations ||
                  "Sin recomendaciones registradas."}
              </p>
            </PreviewSection>

            <PreviewSection title="Fotografías">
              {!selectedInspection.photos?.length ? (
                <p>No hay fotografías registradas.</p>
              ) : (
                <div className="previewPhotos">
                  {selectedInspection.photos.map((photo, index) => (
                    <article key={photo.id || index}>
                      <img
                        src={photo.dataUrl}
                        alt={photo.type || "Evidencia"}
                      />

                      <b>
                        {index + 1}. {photo.type || "Fotografía"}
                      </b>

                      <p>
                        {photo.observation || "Sin observación."}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </PreviewSection>

            <div className="previewActions">
              <button
                className="secondaryButton"
                onClick={() => setSelectedInspection(null)}
              >
                Cerrar
              </button>

              <button onClick={() => exportPDF(selectedInspection)}>
                <Download />
                Exportar PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function PreviewSection({ title, children }) {
  return (
    <section className="previewSection">
      <h3>{title}</h3>
      {children}
    </section>
  );
}