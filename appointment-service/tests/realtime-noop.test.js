import { emitAppointmentEvent } from "../utils/realtime.js";

describe("realtime (uninitialized)", () => {
  it("does not throw when emitAppointmentEvent is called before initRealtime has run", () => {
    expect(() => emitAppointmentEvent("appointment:deleted", { _id: "does-not-matter" })).not.toThrow();
  });
});
