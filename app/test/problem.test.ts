import { describe, expect, test } from "vitest";
import { getLastError, problemMailto, recordError, SUPPORT_MAIL } from "../src/core/problem";

describe("problem report", () => {
  test("mailto goes to support with version and mode, no other data", () => {
    const url = problemMailto({ version: "1.2.3", geoeffnetAls: "App vom Home-Bildschirm" });
    expect(url.startsWith(`mailto:${SUPPORT_MAIL}?subject=`)).toBe(true);
    const body = decodeURIComponent(url.split("&body=")[1]);
    expect(decodeURIComponent(url.split("subject=")[1].split("&")[0])).toBe("Zugzy 1.2.3: Problem");
    expect(body).toContain("Zugzy-Version: 1.2.3");
    expect(body).toContain("App vom Home-Bildschirm");
    expect(body).not.toContain("Letzte Fehlermeldung");
  });
  test("last error is recorded shortened and included", () => {
    recordError(new Error("x".repeat(300)));
    expect(getLastError()).toHaveLength(200);
    recordError("   ");
    expect(getLastError()).toHaveLength(200);
    recordError("Brett kaputt");
    const body = decodeURIComponent(problemMailto({ version: "1", geoeffnetAls: "Webseite im Browser", lastError: getLastError() }).split("&body=")[1]);
    expect(body).toContain("Webseite im Browser");
    expect(body).toContain("Letzte Fehlermeldung: Brett kaputt");
  });
});
