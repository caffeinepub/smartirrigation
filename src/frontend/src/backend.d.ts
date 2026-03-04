import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface IrrigationSession {
    startTime: bigint;
    status: Variant_scheduled_active_cancelled_completed;
    endTime?: bigint;
    waterAmount: number;
    fieldId: FieldId;
}
export interface Field {
    id: FieldId;
    minMoisture: number;
    area: number;
    name: string;
    maxMoisture: number;
    cropType: string;
    location: string;
}
export interface IrrigationSchedule {
    startTime: bigint;
    isActive: boolean;
    durationMinutes: bigint;
    activeDays: Array<bigint>;
    fieldId: FieldId;
}
export interface SensorReading {
    temperature: number;
    timestamp: bigint;
    moisture: number;
    fieldId: FieldId;
}
export type FieldId = bigint;
export interface Recommendation {
    moistureLevel: number;
    timestamp: bigint;
    recommendation: string;
    fieldId: FieldId;
}
export interface Alert {
    id: bigint;
    isRead: boolean;
    message: string;
    timestamp: bigint;
    fieldId: FieldId;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_scheduled_active_cancelled_completed {
    scheduled = "scheduled",
    active = "active",
    cancelled = "cancelled",
    completed = "completed"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createField(name: string, area: number, cropType: string, minMoisture: number, maxMoisture: number, location: string): Promise<FieldId>;
    deleteField(fieldId: FieldId): Promise<void>;
    getAlerts(fieldId: FieldId): Promise<Array<Alert>>;
    getAllAlerts(): Promise<Array<Alert>>;
    getAllFields(): Promise<Array<Field>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getField(fieldId: FieldId): Promise<Field>;
    getIrrigationSchedule(fieldId: FieldId): Promise<IrrigationSchedule>;
    getIrrigationSessions(fieldId: FieldId): Promise<Array<IrrigationSession>>;
    getRecommendations(fieldId: FieldId): Promise<Array<Recommendation>>;
    getSensorReadings(fieldId: FieldId): Promise<Array<SensorReading>>;
    getUnreadAlerts(fieldId: FieldId): Promise<Array<Alert>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    logIrrigationSession(fieldId: FieldId, waterAmount: number, startTime: bigint, endTime: bigint | null, status: Variant_scheduled_active_cancelled_completed): Promise<void>;
    markAlertAsRead(alertId: bigint, fieldId: FieldId): Promise<void>;
    recordSensorReading(fieldId: FieldId, moisture: number, temperature: number): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setIrrigationSchedule(fieldId: FieldId, startTime: bigint, durationMinutes: bigint, activeDays: Array<bigint>, isActive: boolean): Promise<void>;
    updateField(fieldId: FieldId, name: string, area: number, cropType: string, minMoisture: number, maxMoisture: number, location: string): Promise<void>;
}
