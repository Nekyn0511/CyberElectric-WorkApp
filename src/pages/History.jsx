import React, { useState } from "react";
import {
  Download,
  Eye,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
  Smartphone,
  X,
} from "lucide-react";

import { generateInspectionPDF } from "../services/pdfService";
import { testNativeFile } from "../services/nativeFileTest";

export default function History({
  clients = [],
  properties = [],
  inspections = [],
}) {
  const [selectedInspection, setSelectedInspection] =
    useState(null);

  const [exportingId, setExportingId] =
    useState(null);

  const [testingNative, setTestingNative] =
    useState(false);

  function getClient(clientId) {
    return clients.find(
      (client) => client.id === clientId
    );
  }

  function getProperty(propertyId) {
    return properties.find(
      (property) => property.id === propertyId
    );
  }

  async function handleNativeTest() {
    if (testingNative) {
      return;
    }

    try {
      setTestingNative(true);

      const result = await testNativeFile();

      console.log(
        "Resultado prueba nativa:",
        result
      );
    } catch (error) {
      console.error(
        "Falló la prueba nativa:",
        error
      );

      alert(
        `Falló la prueba de archivos:\n\n${
          error?.message || String(error)
        }`
      );
    } finally {
      setTestingNative(false);
    }
  }

  async function exportPDF(inspection) {
    if (!inspection) {
      alert(
        "No se encontraron los datos de la inspección."
      );
      return;
    }

    if (exportingId) {
      return;
    }

    const inspectionId =
      inspection.id || "temporary-inspection";

    try {
      setExportingId(inspectionId);

      const client = getClient(
        inspection.clientId
      );

      const property = getProperty(
        inspection.propertyId
      );

      console.log(
        "Iniciando exportación PDF:",
        {
          inspection,
          client,
          property,
        }
      );

      const result =
        await generateInspectionPDF({
          inspection,
          client,
          property,
        });

      console.log(
        "PDF exportado correctamente:",
        result
      );

      /*
       * En Android, pdfService abrirá el menú
       * nativo para compartir o guardar.
       *
       * En navegador, descargará el PDF.
       */
    } catch (error) {
      console.error(
        "Error completo al exportar PDF:",
        error
      );

      alert(
        `No se pudo exportar el PDF.\n\n${
          error?.message ||
          "Error desconocido."
        }\n\nRevisa Logcat si estás probando en Android.`
      );
    } finally {
      setExportingId(null);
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

      {/* BOTÓN TEMPORAL PARA COMPROBAR LOS PLUGINS */}

      <div className="panel">
        <h3>Prueba de exportación Android</h3>

        <p>
          Este botón comprueba si Android puede
          crear y compartir un archivo.
        </p>

        <button
          type="button"
          className="secondaryButton"
          disabled={testingNative}
          onClick={handleNativeTest}
        >
          {testingNative ? (
            <LoaderCircle className="spinIcon" />
          ) : (
            <Smartphone />
          )}

          {testingNative
            ? "Probando..."
            : "Probar guardado nativo"}
        </button>
      </div>

      {inspections.length === 0 && (
        <div className="panel">
          No existen inspecciones guardadas.
        </div>
      )}

      {inspections.map(
        (inspection, index) => {
          const client = getClient(
            inspection.clientId
          );

          const property = getProperty(
            inspection.propertyId
          );

          const inspectionKey =
            inspection.id ||
            `inspection-${index}`;

          const isExporting =
            exportingId === inspectionKey ||
            exportingId === inspection.id;

          return (
            <article
              className="historyCard"
              key={inspectionKey}
            >
              <div className="historyHeader">
                <div>
                  <b>
                    {client?.name ||
                      "Sin cliente"}
                  </b>

                  <span>
                    {property?.name ||
                      property?.address ||
                      "Sin propiedad"}
                  </span>
                </div>

                <strong>
                  {inspection.risk ||
                    "Sin riesgo"}
                </strong>
              </div>

              <div className="historyInfo">
                <p>
                  <b>Fecha:</b>{" "}
                  {inspection.date || "-"}
                </p>

                <p>
                  <b>Falla:</b>{" "}
                  {inspection.fault || "-"}
                </p>

                <p>
                  <ImageIcon />
                  Fotografías:{" "}
                  {inspection.photos?.length ||
                    0}
                </p>

                {inspection.analysis && (
                  <>
                    <p>
                      <b>Estado:</b>{" "}
                      {inspection.analysis
                        .generalStatus || "-"}
                    </p>

                    <p>
                      <b>
                        Índice referencial:
                      </b>{" "}
                      {inspection.analysis
                        .health ?? "-"}
                      /100
                    </p>
                  </>
                )}
              </div>

              <div className="historyActions">
                <button
                  type="button"
                  className="secondaryButton"
                  onClick={() =>
                    setSelectedInspection(
                      inspection
                    )
                  }
                >
                  <Eye />
                  Ver informe
                </button>

                <button
                  type="button"
                  disabled={
                    Boolean(exportingId)
                  }
                  onClick={() =>
                    exportPDF(inspection)
                  }
                >
                  {isExporting ? (
                    <LoaderCircle className="spinIcon" />
                  ) : (
                    <Download />
                  )}

                  {isExporting
                    ? "Generando..."
                    : "Exportar PDF"}
                </button>
              </div>
            </article>
          );
        }
      )}

      {selectedInspection && (
        <ReportPreview
          inspection={selectedInspection}
          client={getClient(
            selectedInspection.clientId
          )}
          property={getProperty(
            selectedInspection.propertyId
          )}
          isExporting={
            Boolean(exportingId)
          }
          onClose={() =>
            setSelectedInspection(null)
          }
          onExport={() =>
            exportPDF(selectedInspection)
          }
        />
      )}
    </section>
  );
}

function ReportPreview({
  inspection,
  client,
  property,
  isExporting,
  onClose,
  onExport,
}) {
  const checkedItems = Object.keys(
    inspection.checks || {}
  ).filter(
    (item) => inspection.checks[item]
  );

  const measurementEntries =
    Object.entries(
      inspection.measurements || {}
    );

  return (
    <div className="reportOverlay">
      <div className="reportPreview">
        <div className="reportPreviewHeader">
          <div>
            <h2>Informe técnico</h2>

            <p>
              {client?.name ||
                "Sin cliente"}
            </p>
          </div>

          <button
            type="button"
            className="closeButton"
            onClick={onClose}
            aria-label="Cerrar informe"
          >
            <X />
          </button>
        </div>

        <PreviewSection title="Datos generales">
          <p>
            <b>Cliente:</b>{" "}
            {client?.name || "-"}
          </p>

          <p>
            <b>Empresa:</b>{" "}
            {client?.company || "-"}
          </p>

          <p>
            <b>Propiedad:</b>{" "}
            {property?.name ||
              property?.address ||
              "-"}
          </p>

          <p>
            <b>Dirección:</b>{" "}
            {property?.address || "-"}
          </p>

          <p>
            <b>Fecha:</b>{" "}
            {inspection.date || "-"}
          </p>

          <p>
            <b>Falla:</b>{" "}
            {inspection.fault || "-"}
          </p>

          <p>
            <b>Riesgo:</b>{" "}
            {inspection.risk || "-"}
          </p>
        </PreviewSection>

        {inspection.analysis && (
          <PreviewSection title="Análisis automático">
            <p>
              <b>Estado general:</b>{" "}
              {inspection.analysis
                .generalStatus || "-"}
            </p>

            <p>
              <b>Índice referencial:</b>{" "}
              {inspection.analysis
                .health ?? "-"}
              /100
            </p>

            <AnalysisLine
              label="Desbalance sin carga"
              result={
                inspection.analysis
                  .lineNoLoadImbalance
              }
            />

            <AnalysisLine
              label="Desbalance con carga"
              result={
                inspection.analysis
                  .lineWithLoadImbalance
              }
            />

            <AnalysisLine
              label="Desbalance de corriente"
              result={
                inspection.analysis
                  .currentImbalance
              }
            />
          </PreviewSection>
        )}

        <PreviewSection title="Mediciones">
          {measurementEntries.length ===
          0 ? (
            <p>
              No hay mediciones registradas.
            </p>
          ) : (
            <div className="previewMeasurements">
              {measurementEntries.map(
                ([key, value]) => (
                  <div key={key}>
                    <span>{key}</span>

                    <b>
                      {value || "-"}{" "}
                      {getUnit(key)}
                    </b>
                  </div>
                )
              )}
            </div>
          )}
        </PreviewSection>

        <PreviewSection title="Checklist">
          {checkedItems.length === 0 ? (
            <p>No hay ítems marcados.</p>
          ) : (
            <ul>
              {checkedItems.map(
                (item) => (
                  <li key={item}>
                    {item}
                  </li>
                )
              )}
            </ul>
          )}
        </PreviewSection>

        <PreviewSection title="Diagnóstico">
          <p>
            {inspection.diagnosis ||
              "Sin diagnóstico registrado."}
          </p>
        </PreviewSection>

        <PreviewSection title="Recomendaciones">
          <p>
            {inspection.recommendations ||
              "Sin recomendaciones registradas."}
          </p>
        </PreviewSection>

        <PreviewSection title="Fotografías">
          {!inspection.photos?.length ? (
            <p>
              No hay fotografías registradas.
            </p>
          ) : (
            <div className="previewPhotos">
              {inspection.photos.map(
                (photo, index) => (
                  <article
                    key={
                      photo.id ||
                      `photo-${index}`
                    }
                  >
                    {photo.dataUrl ? (
                      <img
                        src={photo.dataUrl}
                        alt={
                          photo.type ||
                          "Evidencia"
                        }
                      />
                    ) : (
                      <div className="missingPhoto">
                        Fotografía no disponible
                      </div>
                    )}

                    <b>
                      {index + 1}.{" "}
                      {photo.type ||
                        "Fotografía"}
                    </b>

                    <p>
                      {photo.observation ||
                        "Sin observación."}
                    </p>
                  </article>
                )
              )}
            </div>
          )}
        </PreviewSection>

        <div className="previewActions">
          <button
            type="button"
            className="secondaryButton"
            disabled={isExporting}
            onClick={onClose}
          >
            Cerrar
          </button>

          <button
            type="button"
            disabled={isExporting}
            onClick={onExport}
          >
            {isExporting ? (
              <LoaderCircle className="spinIcon" />
            ) : (
              <Download />
            )}

            {isExporting
              ? "Generando PDF..."
              : "Exportar PDF"}
          </button>
        </div>
      </div>
    </div>
  );
}

function PreviewSection({
  title,
  children,
}) {
  return (
    <section className="previewSection">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function AnalysisLine({
  label,
  result,
}) {
  if (
    !result ||
    result.value === null ||
    result.value === undefined
  ) {
    return null;
  }

  return (
    <p>
      <b>{label}:</b>{" "}
      {result.value}%{" "}
      {result.symbol || ""}
    </p>
  );
}

function getUnit(key) {
  const normalized =
    String(key).toLowerCase();

  if (
    normalized.includes("corriente")
  ) {
    return "A";
  }

  if (
    normalized.includes("frecuencia")
  ) {
    return "Hz";
  }

  if (
    normalized.includes(
      "factor de potencia"
    )
  ) {
    return "";
  }

  return "V";
}