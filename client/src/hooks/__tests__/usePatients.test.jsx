import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { usePatients, useDeletePatient, useUpdatePatient } from "../usePatients.js";

// Mock the API layer entirely - these tests exercise React Query's
// caching/optimistic-update behavior, not real HTTP calls.
jest.mock("../../services/api.js", () => ({
  patientApi: {
    getAll: jest.fn(),
    getById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  },
}));

import { patientApi } from "../../services/api.js";

const patients = [
  { _id: "p1", name: "Ahmed Hassan", status: "Stable" },
  { _id: "p2", name: "Laila Mostafa", status: "Monitoring" },
];

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const wrapper = ({ children }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { wrapper, queryClient };
};

describe("usePatients", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("fetches and returns the patient list", async () => {
    patientApi.getAll.mockResolvedValue(patients);
    const { wrapper } = createWrapper();

    const { result } = renderHook(() => usePatients(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(patients);
    expect(patientApi.getAll).toHaveBeenCalledWith("");
  });

  it("passes the search term through to the API", async () => {
    patientApi.getAll.mockResolvedValue([patients[1]]);
    const { wrapper } = createWrapper();

    renderHook(() => usePatients("Laila"), { wrapper });

    await waitFor(() => expect(patientApi.getAll).toHaveBeenCalledWith("Laila"));
  });
});

describe("useDeletePatient (optimistic update)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("removes the patient from the cache immediately, before the server responds", async () => {
    patientApi.getAll.mockResolvedValue(patients);
    let resolveDelete;
    patientApi.remove.mockReturnValue(
      new Promise((resolve) => {
        resolveDelete = resolve;
      })
    );

    const { wrapper, queryClient } = createWrapper();

    const { result: listResult } = renderHook(() => usePatients(), { wrapper });
    await waitFor(() => expect(listResult.current.isSuccess).toBe(true));

    const { result: deleteResult } = renderHook(() => useDeletePatient(), { wrapper });

    act(() => {
      deleteResult.current.mutate("p1");
    });

    // Optimistic removal should be visible in the cache immediately,
    // without waiting for patientApi.remove to resolve.
    await waitFor(() => {
      const cached = queryClient.getQueryData(["patients", "list", ""]);
      expect(cached).toEqual([patients[1]]);
    });

    resolveDelete();
  });

  it("rolls back the optimistic removal if the server request fails", async () => {
    patientApi.getAll.mockResolvedValue(patients);
    patientApi.remove.mockRejectedValue(new Error("Network error"));

    const { wrapper, queryClient } = createWrapper();

    const { result: listResult } = renderHook(() => usePatients(), { wrapper });
    await waitFor(() => expect(listResult.current.isSuccess).toBe(true));

    const { result: deleteResult } = renderHook(() => useDeletePatient(), { wrapper });

    act(() => {
      deleteResult.current.mutate("p1");
    });

    await waitFor(() => expect(deleteResult.current.isError).toBe(true));

    const cached = queryClient.getQueryData(["patients", "list", ""]);
    expect(cached).toEqual(patients);
  });
});

describe("useUpdatePatient (optimistic update)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("patches the cached patient immediately with the new values", async () => {
    patientApi.getAll.mockResolvedValue(patients);
    let resolveUpdate;
    patientApi.update.mockReturnValue(
      new Promise((resolve) => {
        resolveUpdate = resolve;
      })
    );

    const { wrapper, queryClient } = createWrapper();

    const { result: listResult } = renderHook(() => usePatients(), { wrapper });
    await waitFor(() => expect(listResult.current.isSuccess).toBe(true));

    const { result: updateResult } = renderHook(() => useUpdatePatient(), { wrapper });

    act(() => {
      updateResult.current.mutate({ id: "p1", payload: { status: "Critical" } });
    });

    await waitFor(() => {
      const cached = queryClient.getQueryData(["patients", "list", ""]);
      expect(cached.find((p) => p._id === "p1").status).toBe("Critical");
    });

    resolveUpdate({ ...patients[0], status: "Critical" });
  });
});
