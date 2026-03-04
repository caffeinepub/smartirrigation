import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Alert,
  Field,
  FieldId,
  IrrigationSchedule,
  IrrigationSession,
  Recommendation,
  SensorReading,
  UserProfile,
} from "../backend.d";
import { Variant_scheduled_active_cancelled_completed } from "../backend.d";
import { useActor } from "./useActor";

// ─── Helpers ────────────────────────────────────────────────────────────────
export function nsToDate(ns: bigint): Date {
  return new Date(Number(ns / BigInt(1_000_000)));
}

export function dateToNs(d: Date): bigint {
  return BigInt(d.getTime()) * BigInt(1_000_000);
}

export { Variant_scheduled_active_cancelled_completed };

// ─── Fields ─────────────────────────────────────────────────────────────────
export function useGetAllFields() {
  const { actor, isFetching } = useActor();
  return useQuery<Field[]>({
    queryKey: ["fields"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllFields();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateField() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      area: number;
      cropType: string;
      minMoisture: number;
      maxMoisture: number;
      location: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.createField(
        data.name,
        data.area,
        data.cropType,
        data.minMoisture,
        data.maxMoisture,
        data.location,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["fields"] }),
  });
}

export function useUpdateField() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      fieldId: FieldId;
      name: string;
      area: number;
      cropType: string;
      minMoisture: number;
      maxMoisture: number;
      location: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateField(
        data.fieldId,
        data.name,
        data.area,
        data.cropType,
        data.minMoisture,
        data.maxMoisture,
        data.location,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["fields"] }),
  });
}

export function useDeleteField() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (fieldId: FieldId) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteField(fieldId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["fields"] }),
  });
}

// ─── Sensor Readings ─────────────────────────────────────────────────────────
export function useGetSensorReadings(fieldId: FieldId | null) {
  const { actor, isFetching } = useActor();
  return useQuery<SensorReading[]>({
    queryKey: ["sensorReadings", fieldId?.toString()],
    queryFn: async () => {
      if (!actor || fieldId === null) return [];
      return actor.getSensorReadings(fieldId);
    },
    enabled: !!actor && !isFetching && fieldId !== null,
  });
}

export function useRecordSensorReading() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      fieldId: FieldId;
      moisture: number;
      temperature: number;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.recordSensorReading(
        data.fieldId,
        data.moisture,
        data.temperature,
      );
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({
        queryKey: ["sensorReadings", vars.fieldId.toString()],
      });
      qc.invalidateQueries({
        queryKey: ["recommendations", vars.fieldId.toString()],
      });
    },
  });
}

// ─── Irrigation Schedule ─────────────────────────────────────────────────────
export function useGetIrrigationSchedule(fieldId: FieldId | null) {
  const { actor, isFetching } = useActor();
  return useQuery<IrrigationSchedule | null>({
    queryKey: ["irrigationSchedule", fieldId?.toString()],
    queryFn: async () => {
      if (!actor || fieldId === null) return null;
      try {
        return await actor.getIrrigationSchedule(fieldId);
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching && fieldId !== null,
  });
}

export function useSetIrrigationSchedule() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      fieldId: FieldId;
      startTime: bigint;
      durationMinutes: bigint;
      activeDays: Array<bigint>;
      isActive: boolean;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.setIrrigationSchedule(
        data.fieldId,
        data.startTime,
        data.durationMinutes,
        data.activeDays,
        data.isActive,
      );
    },
    onSuccess: (_d, vars) =>
      qc.invalidateQueries({
        queryKey: ["irrigationSchedule", vars.fieldId.toString()],
      }),
  });
}

// ─── Irrigation Sessions ──────────────────────────────────────────────────────
export function useGetIrrigationSessions(fieldId: FieldId | null) {
  const { actor, isFetching } = useActor();
  return useQuery<IrrigationSession[]>({
    queryKey: ["irrigationSessions", fieldId?.toString()],
    queryFn: async () => {
      if (!actor || fieldId === null) return [];
      return actor.getIrrigationSessions(fieldId);
    },
    enabled: !!actor && !isFetching && fieldId !== null,
  });
}

export function useLogIrrigationSession() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      fieldId: FieldId;
      waterAmount: number;
      startTime: bigint;
      endTime: bigint | null;
      status: Variant_scheduled_active_cancelled_completed;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.logIrrigationSession(
        data.fieldId,
        data.waterAmount,
        data.startTime,
        data.endTime,
        data.status,
      );
    },
    onSuccess: (_d, vars) =>
      qc.invalidateQueries({
        queryKey: ["irrigationSessions", vars.fieldId.toString()],
      }),
  });
}

// ─── Alerts ───────────────────────────────────────────────────────────────────
export function useGetAllAlerts() {
  const { actor, isFetching } = useActor();
  return useQuery<Alert[]>({
    queryKey: ["alerts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllAlerts();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30000,
  });
}

export function useMarkAlertAsRead() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { alertId: bigint; fieldId: FieldId }) => {
      if (!actor) throw new Error("No actor");
      return actor.markAlertAsRead(data.alertId, data.fieldId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["alerts"] }),
  });
}

// ─── Recommendations ──────────────────────────────────────────────────────────
export function useGetRecommendations(fieldId: FieldId | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Recommendation[]>({
    queryKey: ["recommendations", fieldId?.toString()],
    queryFn: async () => {
      if (!actor || fieldId === null) return [];
      return actor.getRecommendations(fieldId);
    },
    enabled: !!actor && !isFetching && fieldId !== null,
  });
}

// ─── User Profile ─────────────────────────────────────────────────────────────
export function useGetUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}
