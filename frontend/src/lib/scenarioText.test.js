import { describe, expect, it } from "vitest";
import { localizeScenarioText } from "./scenarioText";

const es = {
  "scenario.copy.priceHolds": "El precio se mantiene por encima de",
  "scenario.copy.priceTests": "El precio prueba",
  "scenario.copy.sustainedAbove": "Negociacion sostenida por encima de",
  "scenario.copy.sustainedBelow": "Negociacion sostenida por debajo de",
  "scenario.copy.failureSupport": "No sostenerse por encima del soporte cercano en",
  "scenario.copy.recoveryResistance": "Recuperacion por encima de la resistencia cercana en",
  "scenario.copy.tradeVah": "Entrada en VAH en",
  "scenario.copy.resistance": "resistencia",
  "scenario.copy.support": "soporte",
  "scenario.copy.nearby": "cercano",
  "scenario.copy.spot": "El spot",
  "scenario.copy.classified": "se clasifica como",
  "scenario.copy.aboveGamma": "POR ENCIMA DE GAMMA MAYOR",
  "scenario.copy.regularSession": "en sesion REGULAR",
  "scenario.copy.mixedFailureSupport": "No sostenerse por encima del soporte cercano en",
  "scenario.copy.mixedRecoveryResistance": "Recuperacion por encima de la resistencia cercana en",
  "scenario.copy.mixedRecoverySupport": "Recuperacion por encima del soporte cercano en",
  "scenario.copy.mixedPriceHolds": "El precio se mantiene",
  "scenario.copy.mixedSustainedTrade": "Negociacion sostenida",
  "scenario.copy.mixedFailureHold": "No sostenerse",
  "scenario.copy.mixedRecovery": "Recuperacion",
  "scenario.copy.mixedTradeInto": "Entrada en",
  "scenario.copy.aboveWord": "por encima de",
  "scenario.copy.belowWord": "por debajo de",
  "scenario.copy.atWord": "en",
  "scenario.copy.brokenNearby": "cercano",
};

describe("localizeScenarioText", () => {
  it("localizes backend scenario titles, triggers, and invalidations while preserving levels", () => {
    const translate = (key, fallback) => es[key] || fallback;

    expect(localizeScenarioText("Price holds above 7700", translate)).toBe("El precio se mantiene por encima de 7700");
    expect(localizeScenarioText("Sustained trade above 7700", translate)).toBe("Negociacion sostenida por encima de 7700");
    expect(localizeScenarioText("Failure to hold above nearby support at 7774.44", translate)).toBe("No sostenerse por encima del soporte cercano en 7774.44");
    expect(localizeScenarioText("Price tests 7780.56 resistance", translate)).toBe("El precio prueba 7780.56 resistencia");
    expect(localizeScenarioText("Spot 7776.5 is classified as ABOVE_MAJOR_GAMMA in REGULAR session.", translate)).toBe("El spot 7776.5 se clasifica como POR ENCIMA DE GAMMA MAYOR en sesion REGULAR.");
    expect(localizeScenarioText("El precio mantiene por encima de 7700", translate)).toBe("El precio se mantiene por encima de 7700");
    expect(localizeScenarioText("Sustained trade por encima de 7700", translate)).toBe("Negociacion sostenida por encima de 7700");
    expect(localizeScenarioText("Failure to hold por encima de cerca deby soporte en 7774.44", translate)).toBe("No sostenerse por encima del soporte cercano en 7774.44");
  });

  it("leaves English scenario text unchanged with the English dictionary", () => {
    expect(localizeScenarioText("Price holds above 7700", (_key, fallback) => fallback)).toBe("Price holds above 7700");
  });

  it("preserves null and empty optional copy", () => {
    expect(localizeScenarioText(null, (_key, fallback) => fallback)).toBeNull();
    expect(localizeScenarioText("", (_key, fallback) => fallback)).toBe("");
  });
});