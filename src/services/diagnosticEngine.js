// Motor de análisis de mediciones de Cyber Electric.
// Los límites son referencias configurables para apoyo en terreno.
// No reemplazan una evaluación normativa formal.

function toNumber(value) {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : null;
}

function buildRange(nominal, tolerancePercent) {
  const tolerance = nominal * (tolerancePercent / 100);

  return {
    minimum: nominal - tolerance,
    maximum: nominal + tolerance,
  };
}

export function analyzeVoltage(
  value,
  nominal,
  tolerancePercent = 5
) {
  const measured = toNumber(value);

  if (measured === null) {
    return {
      status: "empty",
      label: "Sin dato",
      symbol: "⚪",
      message: "No se ingresó una medición.",
    };
  }

  const range = buildRange(
    Number(nominal),
    Number(tolerancePercent)
  );

  if (measured < range.minimum) {
    return {
      status: "critical",
      label: "Voltaje bajo",
      symbol: "🔴",
      message: `${measured} V está bajo la referencia configurada de ${range.minimum.toFixed(
        1
      )} a ${range.maximum.toFixed(1)} V.`,
    };
  }

  if (measured > range.maximum) {
    return {
      status: "warning",
      label: "Voltaje alto",
      symbol: "🟡",
      message: `${measured} V está sobre la referencia configurada de ${range.minimum.toFixed(
        1
      )} a ${range.maximum.toFixed(1)} V.`,
    };
  }

  return {
    status: "good",
    label: "En referencia",
    symbol: "🟢",
    message: `${measured} V está dentro de la referencia configurada.`,
  };
}

export function analyzeVoltageDrop(noLoad, withLoad) {
  const initial = toNumber(noLoad);
  const loaded = toNumber(withLoad);

  if (initial === null || loaded === null || initial === 0) {
    return {
      value: null,
      status: "empty",
      label: "Sin datos",
      symbol: "⚪",
      message:
        "Ingresa el voltaje sin carga y con carga.",
    };
  }

  const drop = ((initial - loaded) / initial) * 100;
  const rounded = Number(drop.toFixed(2));

  if (drop < 0) {
    return {
      value: rounded,
      status: "warning",
      label: "Aumento con carga",
      symbol: "🟡",
      message: `La tensión aumentó ${Math.abs(
        rounded
      )}% con carga. Verificar las mediciones.`,
    };
  }

  if (drop <= 3) {
    return {
      value: rounded,
      status: "good",
      label: "Caída baja",
      symbol: "🟢",
      message: `Caída calculada: ${rounded}%.`,
    };
  }

  if (drop <= 5) {
    return {
      value: rounded,
      status: "warning",
      label: "Revisar",
      symbol: "🟡",
      message: `Caída calculada: ${rounded}%. Revisar según las condiciones del circuito.`,
    };
  }

  return {
    value: rounded,
    status: "critical",
    label: "Caída importante",
    symbol: "🔴",
    message: `Caída calculada: ${rounded}%. Revisar alimentador, conexiones, protecciones y corriente de arranque.`,
  };
}

export function analyzeImbalance(values = []) {
  const numbers = values
    .map(toNumber)
    .filter((value) => value !== null);

  if (numbers.length !== 3) {
    return {
      value: null,
      status: "empty",
      label: "Sin datos",
      symbol: "⚪",
      message:
        "Se necesitan las tres fases para calcular el desbalance.",
    };
  }

  const average =
    numbers.reduce((sum, value) => sum + value, 0) /
    numbers.length;

  if (average === 0) {
    return {
      value: null,
      status: "empty",
      label: "No calculable",
      symbol: "⚪",
      message: "El promedio no puede ser cero.",
    };
  }

  const maximumDeviation = Math.max(
    ...numbers.map((value) =>
      Math.abs(value - average)
    )
  );

  const imbalance =
    (maximumDeviation / average) * 100;

  const rounded = Number(imbalance.toFixed(2));

  if (imbalance <= 2) {
    return {
      value: rounded,
      status: "good",
      label: "Balance adecuado",
      symbol: "🟢",
      message: `Desbalance aproximado: ${rounded}%.`,
    };
  }

  if (imbalance <= 5) {
    return {
      value: rounded,
      status: "warning",
      label: "Revisar balance",
      symbol: "🟡",
      message: `Desbalance aproximado: ${rounded}%.`,
    };
  }

  return {
    value: rounded,
    status: "critical",
    label: "Desbalance alto",
    symbol: "🔴",
    message: `Desbalance aproximado: ${rounded}%. Revisar fases, conexiones y distribución de cargas.`,
  };
}

export function analyzeInspection(
  measurements = {},
  configuration = {}
) {
  const lineNominal = Number(
    configuration.lineNominal || 380
  );

  const phaseNominal = Number(
    configuration.phaseNominal || 220
  );

  const tolerancePercent = Number(
    configuration.tolerancePercent || 5
  );

  const linePairs = ["L1-L2", "L2-L3", "L3-L1"];
  const phasePairs = ["L1-N", "L2-N", "L3-N"];

  const voltageRows = [
    ...linePairs.map((name) => ({
      name,
      nominal: lineNominal,
      noLoad: measurements[`Sin carga ${name}`] || "",
      withLoad:
        measurements[`Con carga ${name}`] || "",
    })),
    ...phasePairs.map((name) => ({
      name,
      nominal: phaseNominal,
      noLoad: measurements[`Sin carga ${name}`] || "",
      withLoad:
        measurements[`Con carga ${name}`] || "",
    })),
  ].map((row) => ({
    ...row,

    noLoadAnalysis: analyzeVoltage(
      row.noLoad,
      row.nominal,
      tolerancePercent
    ),

    withLoadAnalysis: analyzeVoltage(
      row.withLoad,
      row.nominal,
      tolerancePercent
    ),

    dropAnalysis: analyzeVoltageDrop(
      row.noLoad,
      row.withLoad
    ),
  }));

  const lineNoLoadImbalance = analyzeImbalance(
    linePairs.map(
      (name) => measurements[`Sin carga ${name}`]
    )
  );

  const lineWithLoadImbalance = analyzeImbalance(
    linePairs.map(
      (name) => measurements[`Con carga ${name}`]
    )
  );

  const currentImbalance = analyzeImbalance([
    measurements["Corriente L1"],
    measurements["Corriente L2"],
    measurements["Corriente L3"],
  ]);

  const allStatuses = voltageRows.flatMap((row) => [
    row.noLoadAnalysis.status,
    row.withLoadAnalysis.status,
    row.dropAnalysis.status,
  ]);

  allStatuses.push(
    lineNoLoadImbalance.status,
    lineWithLoadImbalance.status,
    currentImbalance.status
  );

  const criticalCount = allStatuses.filter(
    (status) => status === "critical"
  ).length;

  const warningCount = allStatuses.filter(
    (status) => status === "warning"
  ).length;

  const health = Math.max(
    0,
    100 - criticalCount * 15 - warningCount * 7
  );

  let generalStatus = "🟢 Bueno";

  if (health < 80) {
    generalStatus = "🟡 Revisar";
  }

  if (health < 55) {
    generalStatus = "🔴 Crítico";
  }

  return {
    voltageRows,
    lineNoLoadImbalance,
    lineWithLoadImbalance,
    currentImbalance,
    health,
    generalStatus,
    configuration: {
      lineNominal,
      phaseNominal,
      tolerancePercent,
    },
  };
}