import { emitPatientEvent } from "../utils/realtime.js";

// A fresh test file gets its own module registry, so - unlike
// realtime.test.js, where beforeAll() already calls initRealtime() - the
// `io` singleton inside utils/realtime.js here is genuinely still null,
// the same way it is in patient.test.js/appointment.test.js, which import
// app.js directly via supertest without ever going through server.js.
describe("realtime (uninitialized)", () => {
  it("does not throw when emitPatientEvent is called before initRealtime has run", () => {
    expect(() => emitPatientEvent("patient:deleted", { _id: "does-not-matter" })).not.toThrow();
  });
});
