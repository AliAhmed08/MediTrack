import http from "http";
import { io as ioClient } from "socket.io-client";
import { initRealtime, emitAppointmentEvent } from "../utils/realtime.js";

describe("realtime (Socket.IO)", () => {
  let httpServer;
  let port;

  beforeAll((done) => {
    httpServer = http.createServer();
    initRealtime(httpServer, "*");
    httpServer.listen(0, () => {
      port = httpServer.address().port;
      done();
    });
  });

  afterAll((done) => {
    httpServer.close(done);
  });

  const connectClient = () =>
    ioClient(`http://localhost:${port}`, {
      path: "/api/appointments/socket.io",
      transports: ["websocket"],
      forceNew: true,
    });

  it("delivers an appointment:created event to a connected client", (done) => {
    const client = connectClient();

    client.on("connect", () => {
      emitAppointmentEvent("appointment:created", { _id: "appt1", doctorName: "Dr. Omar Fathy" });
    });

    client.on("appointment:created", (payload) => {
      expect(payload).toEqual({ _id: "appt1", doctorName: "Dr. Omar Fathy" });
      client.close();
      done();
    });
  });

  it("delivers a status update to multiple simultaneously connected clients", (done) => {
    const clientA = connectClient();
    const clientB = connectClient();
    let received = 0;

    const onEvent = (payload) => {
      expect(payload.status).toBe("Completed");
      received += 1;
      if (received === 2) {
        clientA.close();
        clientB.close();
        done();
      }
    };

    clientA.on("appointment:updated", onEvent);
    clientB.on("appointment:updated", onEvent);

    let readyCount = 0;
    const onConnect = () => {
      readyCount += 1;
      if (readyCount === 2) {
        emitAppointmentEvent("appointment:updated", { _id: "appt1", status: "Completed" });
      }
    };
    clientA.on("connect", onConnect);
    clientB.on("connect", onConnect);
  });
});
