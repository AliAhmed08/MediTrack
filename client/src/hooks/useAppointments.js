import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { appointmentApi } from "../services/api.js";

export const appointmentKeys = {
  all: ["appointments"],
  list: () => ["appointments", "list"],
  detail: (id) => ["appointments", "detail", id],
};

export const useAppointments = () => {
  return useQuery({
    queryKey: appointmentKeys.list(),
    queryFn: () => appointmentApi.getAll(),
  });
};

export const useAppointment = (id) => {
  return useQuery({
    queryKey: appointmentKeys.detail(id),
    queryFn: () => appointmentApi.getById(id),
    enabled: Boolean(id),
  });
};

export const useCreateAppointment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => appointmentApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
    },
  });
};

export const useUpdateAppointment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => appointmentApi.update(id, payload),

    // Optimistic update - e.g. flipping an appointment's status shows
    // the new status instantly instead of waiting on a round trip.
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: appointmentKeys.all });

      const previousQueries = queryClient.getQueriesData({ queryKey: appointmentKeys.all });

      queryClient.setQueriesData({ queryKey: appointmentKeys.list() }, (old) =>
        Array.isArray(old) ? old.map((a) => (a._id === id ? { ...a, ...payload } : a)) : old
      );
      queryClient.setQueryData(appointmentKeys.detail(id), (old) => (old ? { ...old, ...payload } : old));

      return { previousQueries };
    },

    onError: (_error, _variables, context) => {
      context?.previousQueries?.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },

    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
      queryClient.invalidateQueries({ queryKey: appointmentKeys.detail(variables.id) });
    },
  });
};

export const useDeleteAppointment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => appointmentApi.remove(id),

    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: appointmentKeys.all });

      const previousQueries = queryClient.getQueriesData({ queryKey: appointmentKeys.all });

      queryClient.setQueriesData({ queryKey: appointmentKeys.list() }, (old) =>
        Array.isArray(old) ? old.filter((a) => a._id !== id) : old
      );

      return { previousQueries };
    },

    onError: (_error, _id, context) => {
      context?.previousQueries?.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
    },
  });
};
