import React, { useMemo, useState } from "react";
import { analyzeInspection } from "../services/diagnosticEngine";
import {
  Camera,
  ClipboardCheck,
  Save,
  Trash2,
} from "lucide-react";

const EMPTY_INSPECTION = {
 
  id: "",
  clientId: "",
  propertyId: "",
  date: new Date().toISOString().slice(0, 10),

  lineNominal: "380",
  phaseNominal: "220",
  tolerancePercent: "5",

  fault: "Baja de voltaje",
  checks: {},
  measurements: {},
  diagnosis: "",
  recommendations: "",
  risk: "🟡 Medio",
  photos: [],
};

const CHECKLIST = [
  "Entrevista inicial realizada",
  "Tablero general inspeccionado",
  "Protecciones revisadas",
  "Automáticos revisados",
  "Diferencial revisado",
  "Contactores revisados",
  "Bornes y conexiones revisados",
  "Neutro revisado",
  "Puesta a tierra revisada",
  "Señales de calentamiento verificadas",
  "Fotografías tomadas",
  "Cliente informado",
];

const VOLTAGE_MEASUREMENTS = [
  { key: "L1-L2", unit: "V" },
  { key: "L2-L3", unit: "V" },
  { key: "L3-L1", unit: "V" },
  { key: "L1-N", unit: "V" },
  { key: "L2-N", unit: "V" },
  { key: "L3-N", unit: "V" },
];

const CURRENT_MEASUREMENTS = [
  { key: "Corriente L1", unit: "A" },
  { key: "Corriente L2", unit: "A" },
  { key: "Corriente L3", unit: "A" },
];

export default function Inspection({
  clients = [],
  properties = [],
  inspections = [],
  saveInspections,
}) {
  const [form, setForm] = useState(EMPTY_INSPECTION);
  const [photoType, setPhotoType] = useState("Tablero general");
  const [photoObservation, setPhotoObservation] = useState("");
  const [processingPhoto, setProcessingPhoto] = useState(false);

  const availableProperties = properties.filter(
    (property) => property.clientId === form.clientId
  );
  const analysis = useMemo(
  () =>
    analyzeInspection(form.measurements, {
      lineNominal: form.lineNominal,
      phaseNominal: form.phaseNominal,
      tolerancePercent:
        form.tolerancePercent,
    }),
  [
    form.measurements,
    form.lineNominal,
    form.phaseNominal,
    form.tolerancePercent,
  ]
);

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateMeasurement(key, value) {
    setForm((current) => ({
      ...current,
      measurements: {
        ...current.measurements,
        [key]: value,
      },
    }));
  }

  function toggleCheck(item) {
    setForm((current) => ({
      ...current,
      checks: {
        ...current.checks,
        [item]: !current.checks[item],
      },
    }));
  }

  async function handlePhoto(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    try {
      setProcessingPhoto(true);

      const dataUrl = await compressImage(file);

      const newPhoto = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        type: photoType,
        observation: photoObservation.trim(),
        dataUrl,
      };

      setForm((current) => ({
        ...current,
        photos: [...current.photos, newPhoto],
      }));

      setPhotoObservation("");
    } catch (error) {
      console.error(error);
      alert("No fue posible procesar la fotografía.");
    } finally {
      setProcessingPhoto(false);
    }
  }

  function removePhoto(photoId) {
    setForm((current) => ({
      ...current,
      photos: current.photos.filter(
        (photo) => photo.id !== photoId
      ),
    }));
  }

  function handleSave() {
    if (!form.clientId) {
      alert("Debes seleccionar un cliente.");
      return;
    }

    if (!form.propertyId) {
      alert("Debes seleccionar una propiedad.");
      return;
    }

    const inspection = {
  ...form,
  analysis,
  id:
    form.id ||
    `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}`,
  createdAt: new Date().toISOString(),
};

    saveInspections([inspection, ...inspections]);

    alert(
      `Inspección guardada correctamente.\nFotografías: ${inspection.photos.length}`
    );

    setForm({
      ...EMPTY_INSPECTION,
      date: new Date().toISOString().slice(0, 10),
    });
  }

  return (
    <section className="screen">
      <header className="simpleHeader">
        <ClipboardCheck />

        <div>
          <h2>Nueva inspección</h2>
          <p>Registro técnico en terreno</p>
        </div>
      </header>

      {/* DATOS GENERALES */}

      <div className="panel">
        <h3>Datos generales</h3>

        <label>
          <span>Cliente</span>

          <select
            value={form.clientId}
            onChange={(event) => {
              setForm((current) => ({
                ...current,
                clientId: event.target.value,
                propertyId: "",
              }));
            }}
          >
            <option value="">Seleccionar cliente</option>

            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Propiedad</span>

          <select
            value={form.propertyId}
            onChange={(event) =>
              updateField("propertyId", event.target.value)
            }
          >
            <option value="">Seleccionar propiedad</option>

            {availableProperties.map((property) => (
              <option key={property.id} value={property.id}>
                {property.name || property.address}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Fecha</span>

          <input
            type="date"
            value={form.date}
            onChange={(event) =>
              updateField("date", event.target.value)
            }
          />
        </label>

        <label>
          <span>Tipo de falla</span>

          <select
            value={form.fault}
            onChange={(event) =>
              updateField("fault", event.target.value)
            }
          >
            <option>Baja de voltaje</option>
            <option>Motor no parte</option>
            <option>Pérdida de fase</option>
            <option>Disparo diferencial</option>
            <option>Disparo automático</option>
            <option>Sobrecarga</option>
            <option>Sin energía</option>
            <option>Otro</option>
          </select>
        </label>

        <label>
  <span>Tensión nominal entre fases</span>

  <select
    value={form.lineNominal}
    onChange={(event) =>
      updateField(
        "lineNominal",
        event.target.value
      )
    }
  >
    <option value="380">380 V</option>
    <option value="400">400 V</option>
    <option value="480">480 V</option>
  </select>
</label>

<label>
  <span>Tensión nominal fase-neutro</span>

  <select
    value={form.phaseNominal}
    onChange={(event) =>
      updateField(
        "phaseNominal",
        event.target.value
      )
    }
  >
    <option value="220">220 V</option>
    <option value="230">230 V</option>
    <option value="277">277 V</option>
  </select>
</label>

<label>
  <span>
    Tolerancia de referencia configurada (%)
  </span>

  <input
    type="number"
    min="1"
    max="15"
    step="0.5"
    value={form.tolerancePercent}
    onChange={(event) =>
      updateField(
        "tolerancePercent",
        event.target.value
      )
    }
  />
</label>
      </div>

      {/* CHECKLIST */}

      <div className="panel">
        <h3>Checklist de inspección</h3>

        {CHECKLIST.map((item) => (
          <label className="check" key={item}>
            <span>{item}</span>

            <input
              type="checkbox"
              checked={Boolean(form.checks[item])}
              onChange={() => toggleCheck(item)}
            />
          </label>
        ))}
      </div>

      {/* MEDICIONES */}

<div className="panel">
  <h3>Mediciones eléctricas</h3>

  <p className="measurementHelp">
    Registra los valores antes de encender la
    maquinaria y durante su funcionamiento.
  </p>

  <div className="voltageTable">
    <div className="voltageTableHeader">
      <b>Medición</b>
      <b>Sin carga</b>
      <b>Con carga</b>
    </div>

    {VOLTAGE_MEASUREMENTS.map(
      (measurement) => {
        const row = analysis.voltageRows.find(
          (item) =>
            item.name === measurement.key
        );

        return (
          <article
            className="voltageRow"
            key={measurement.key}
          >
            <div className="voltageName">
              <b>{measurement.key}</b>

              <small>
                Nominal: {row?.nominal} V
              </small>
            </div>

            <div>
              <input
                type="number"
                inputMode="decimal"
                placeholder="V"
                value={
                  form.measurements[
                    `Sin carga ${measurement.key}`
                  ] || ""
                }
                onChange={(event) =>
                  updateMeasurement(
                    `Sin carga ${measurement.key}`,
                    event.target.value
                  )
                }
              />

              <MeasurementStatus
                result={row?.noLoadAnalysis}
              />
            </div>

            <div>
              <input
                type="number"
                inputMode="decimal"
                placeholder="V"
                value={
                  form.measurements[
                    `Con carga ${measurement.key}`
                  ] || ""
                }
                onChange={(event) =>
                  updateMeasurement(
                    `Con carga ${measurement.key}`,
                    event.target.value
                  )
                }
              />

              <MeasurementStatus
                result={row?.withLoadAnalysis}
              />
            </div>

            <div className="dropResult">
              <span>Caída calculada</span>

              <MeasurementStatus
                result={row?.dropAnalysis}
                showMessage
              />
            </div>
          </article>
        );
      }
    )}
  </div>

  <h3 className="currentTitle">
    Corriente por fase
  </h3>

  <div className="measureGrid">
    {CURRENT_MEASUREMENTS.map(
      (measurement) => (
        <label key={measurement.key}>
          <span>
            {measurement.key} (
            {measurement.unit})
          </span>

          <input
            type="number"
            inputMode="decimal"
            placeholder="A"
            value={
              form.measurements[
                measurement.key
              ] || ""
            }
            onChange={(event) =>
              updateMeasurement(
                measurement.key,
                event.target.value
              )
            }
          />
        </label>
      )
    )}
  </div>
</div>

<div className="panel analysisPanel">
  <h3>Análisis automático</h3>

  <div className="healthResult">
    <span>Índice referencial</span>

    <strong>{analysis.health}/100</strong>

    <b>{analysis.generalStatus}</b>
  </div>

  <AnalysisResult
    title="Desbalance entre fases sin carga"
    result={analysis.lineNoLoadImbalance}
  />

  <AnalysisResult
    title="Desbalance entre fases con carga"
    result={analysis.lineWithLoadImbalance}
  />

  <AnalysisResult
    title="Desbalance de corriente"
    result={analysis.currentImbalance}
  />

  <p className="referenceNotice">
    Los estados corresponden a los límites
    configurados en la aplicación. Deben
    interpretarse junto con el tipo de carga,
    condiciones de operación, placa del equipo y
    normativa aplicable.
  </p>
</div>

      {/* FOTOGRAFÍAS */}

      <div className="panel">
        <h3>Evidencia fotográfica</h3>

        <label>
          <span>Tipo de fotografía</span>

          <select
            value={photoType}
            onChange={(event) =>
              setPhotoType(event.target.value)
            }
          >
            <option>Tablero general</option>
            <option>Protecciones</option>
            <option>Bornes y conexiones</option>
            <option>Motor o maquinaria</option>
            <option>Placa del equipo</option>
            <option>Puesta a tierra</option>
            <option>Canalización</option>
            <option>Otra</option>
          </select>
        </label>

        <label>
          <span>Observación de la fotografía</span>

          <textarea
            value={photoObservation}
            onChange={(event) =>
              setPhotoObservation(event.target.value)
            }
            placeholder="Ej.: borne L1 con señales de calentamiento."
          />
        </label>

        <label className="photoPicker">
          <Camera />

          <span>
            {processingPhoto
              ? "Procesando fotografía..."
              : "Tomar o seleccionar fotografía"}
          </span>

          <input
            className="hiddenFile"
            type="file"
            accept="image/*"
            capture="environment"
            disabled={processingPhoto}
            onChange={handlePhoto}
          />
        </label>

        <div className="photoList">
          {form.photos.map((photo, index) => (
            <article className="photoCard" key={photo.id}>
              <img
                src={photo.dataUrl}
                alt={photo.type}
              />

              <b>
                {index + 1}. {photo.type}
              </b>

              <p>
                {photo.observation || "Sin observación."}
              </p>

              <button
                className="danger"
                type="button"
                onClick={() => removePhoto(photo.id)}
              >
                <Trash2 />
                Eliminar fotografía
              </button>
            </article>
          ))}
        </div>
      </div>

      {/* DIAGNÓSTICO */}

      <div className="panel">
        <h3>Resultado técnico</h3>

        <label>
          <span>Diagnóstico</span>

          <textarea
            value={form.diagnosis}
            onChange={(event) =>
              updateField("diagnosis", event.target.value)
            }
            placeholder="Describe las anomalías detectadas."
          />
        </label>

        <label>
          <span>Recomendaciones</span>

          <textarea
            value={form.recommendations}
            onChange={(event) =>
              updateField(
                "recommendations",
                event.target.value
              )
            }
            placeholder="Indica los trabajos o verificaciones recomendadas."
          />
        </label>

        <label>
          <span>Nivel de riesgo</span>

          <select
            value={form.risk}
            onChange={(event) =>
              updateField("risk", event.target.value)
            }
          >
            <option>🟢 Bajo</option>
            <option>🟡 Medio</option>
            <option>🟠 Alto</option>
            <option>🔴 Crítico</option>
          </select>
        </label>

        <button onClick={handleSave}>
          <Save />
          Guardar inspección
        </button>
      </div>
    </section>
  );
}
function MeasurementStatus({
  result,
  showMessage = false,
}) {
  if (!result) {
    return null;
  }

  return (
    <div
      className={`measurementStatus ${result.status}`}
    >
      <b>
        {result.symbol} {result.label}
      </b>

      {showMessage && (
        <small>{result.message}</small>
      )}
    </div>
  );
}

function AnalysisResult({ title, result }) {
  if (!result) {
    return null;
  }

  return (
    <article
      className={`analysisResult ${result.status}`}
    >
      <div>
        <b>{title}</b>
        <span>{result.message}</span>
      </div>

      <strong>
        {result.symbol}{" "}
        {result.value !== null
          ? `${result.value}%`
          : result.label}
      </strong>
    </article>
  );
}

async function compressImage(file) {
  const objectUrl = URL.createObjectURL(file);

  try {
    const image = await loadImage(objectUrl);

    const maximumWidth = 1200;
    const scale = Math.min(
      1,
      maximumWidth / image.width
    );

    const canvas = document.createElement("canvas");

    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);

    const context = canvas.getContext("2d");

    context.drawImage(
      image,
      0,
      0,
      canvas.width,
      canvas.height
    );

    return canvas.toDataURL("image/jpeg", 0.7);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);

    image.onerror = () =>
      reject(
        new Error("No fue posible abrir la fotografía.")
      );

    image.src = url;
  });
}
