import http from "http";
import { io as ioClient } from "socket.io-client";
import { initRealtime, emitPatientEvent } from "../utils/realtime.js";

/**
 * These tests spin up a bare http.Server (not the full Express app +
 * MongoDB stack) purely to exercise the Socket.IO wiring in isolation:
 * does a client actually receive events broadcast via emitPatientEvent,
 * on the expected path?
 */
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
      path: "/api/socket.io",
      transports: ["websocket"],
      forceNew: true,
    });

  it("delivers a patient:created event to a connected client", (done) => {
    const client = connectClient();

    client.on("connect", () => {
      emitPatientEvent("patient:created", { _id: "abc123", name: "Ahmed Hassan" });
    });

    client.on("patient:created", (payload) => {
      expect(payload).toEqual({ _id: "abc123", name: "Ahmed Hassan" });
      client.close();
      done();
    });
  });

  it("delivers events to multiple simultaneously connected clients", (done) => {
    const clientA = connectClient();
    const clientB = connectClient();
    let received = 0;

    const onEvent = (payload) => {
      expect(payload).toEqual({ _id: "xyz789", name: "Sara Youssef" });
      received += 1;
      if (received === 2) {
        clientA.close();
        clientB.close();
        done();
      }
    };

    clientA.on("patient:updated", onEvent);
    clientB.on("patient:updated", onEvent);

    let readyCount = 0;
    const onConnect = () => {
      readyCount += 1;
      if (readyCount === 2) {
        emitPatientEvent("patient:updated", { _id: "xyz789", name: "Sara Youssef" });
      }
    };
    clientA.on("connect", onConnect);
    clientB.on("connect", onConnect);
  });
});
