import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { patientApi } from "../services/api.js";

export const patientKeys = {
  all: ["patients"],
  list: (search = "") => ["patients", "list", search],
  detail: (id) => ["patients", "detail", id],
};

/**
 * List of patients, optionally filtered by name. React Query serves the
 * cached list instantly on mount (stale-while-revalidate) and refetches
 * in the background - either when it goes stale, or immediately when a
 * real-time event invalidates it (see useRealtimeSync.js).
 */
export const usePatients = (search = "") => {
  return useQuery({
    queryKey: patientKeys.list(search),
    queryFn: () => patientApi.getAll(search),
  });
};

export const usePatient = (id) => {
  return useQuery({
    queryKey: patientKeys.detail(id),
    queryFn: () => patientApi.getById(id),
    enabled: Boolean(id),
  });
};

export const useCreatePatient = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => patientApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: patientKeys.all });
    },
  });
};

export const useUpdatePatient = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => patientApi.update(id, payload),

    // Optimistic update: patch every cached patients list (and the
    // single-patient cache) immediately, before the server confirms,
    // so the UI feels instant. Rolled back in onError if the request
    // fails.
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: patientKeys.all });

      const previousQueries = queryClient.getQueriesData({ queryKey: patientKeys.all });

      queryClient.setQueriesData({ queryKey: ["patients", "list"] }, (old) =>
        Array.isArray(old) ? old.map((p) => (p._id === id ? { ...p, ...payload } : p)) : old
      );
      queryClient.setQueryData(patientKeys.detail(id), (old) => (old ? { ...old, ...payload } : old));

      return { previousQueries };
    },

    onError: (_error, _variables, context) => {
      context?.previousQueries?.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },

    // Cache invalidation: whether the update succeeded or failed, refetch
    // anything that depends on this patient so every view reconciles with
    // the server's actual state.
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: patientKeys.all });
      queryClient.invalidateQueries({ queryKey: patientKeys.detail(variables.id) });
    },
  });
};

export const useDeletePatient = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => patientApi.remove(id),

    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: patientKeys.all });

      const previousQueries = queryClient.getQueriesData({ queryKey: patientKeys.all });

      queryClient.setQueriesData({ queryKey: ["patients", "list"] }, (old) =>
        Array.isArray(old) ? old.filter((p) => p._id !== id) : old
      );

      return { previousQueries };
    },

    onError: (_error, _id, context) => {
      context?.previousQueries?.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: patientKeys.all });
    },
  });
};
