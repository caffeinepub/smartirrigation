import Time "mo:core/Time";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Array "mo:core/Array";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Management
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  type FieldId = Nat;
  type Field = {
    id : FieldId;
    name : Text;
    area : Float;
    cropType : Text;
    minMoisture : Float;
    maxMoisture : Float;
    location : Text;
  };

  module Field {
    public func compare(field1 : Field, field2 : Field) : Order.Order {
      Nat.compare(field1.id, field2.id);
    };
  };

  type SensorReading = {
    fieldId : FieldId;
    timestamp : Int;
    moisture : Float;
    temperature : Float;
  };

  module SensorReading {
    public func compare(reading1 : SensorReading, reading2 : SensorReading) : Order.Order {
      Nat.compare(reading1.fieldId, reading2.fieldId);
    };
  };

  type IrrigationSchedule = {
    fieldId : FieldId;
    startTime : Int;
    durationMinutes : Nat;
    activeDays : [Nat];
    isActive : Bool;
  };

  module IrrigationSchedule {
    public func compare(schedule1 : IrrigationSchedule, schedule2 : IrrigationSchedule) : Order.Order {
      Nat.compare(schedule1.fieldId, schedule2.fieldId);
    };
  };

  type IrrigationSession = {
    fieldId : FieldId;
    waterAmount : Float;
    startTime : Int;
    endTime : ?Int;
    status : { #scheduled; #active; #completed; #cancelled };
  };

  module IrrigationSession {
    public func compare(session1 : IrrigationSession, session2 : IrrigationSession) : Order.Order {
      Nat.compare(session1.fieldId, session2.fieldId);
    };
  };

  type Alert = {
    id : Nat;
    fieldId : FieldId;
    message : Text;
    timestamp : Int;
    isRead : Bool;
  };

  module Alert {
    public func compare(alert1 : Alert, alert2 : Alert) : Order.Order {
      Nat.compare(alert1.fieldId, alert2.fieldId);
    };
  };

  type Recommendation = {
    fieldId : FieldId;
    moistureLevel : Float;
    recommendation : Text;
    timestamp : Int;
  };

  module Recommendation {
    public func compare(recommendation1 : Recommendation, recommendation2 : Recommendation) : Order.Order {
      Nat.compare(recommendation1.fieldId, recommendation2.fieldId);
    };
  };

  // Persistent storage using mutable Maps
  var nextFieldId = 1;
  var nextAlertId = 1;
  let fields = Map.empty<FieldId, Field>();
  let sensorReadings = Map.empty<FieldId, List.List<SensorReading>>();
  let irrigationSchedules = Map.empty<FieldId, IrrigationSchedule>();
  let irrigationSessions = Map.empty<FieldId, List.List<IrrigationSession>>();
  let alerts = Map.empty<FieldId, List.List<Alert>>();
  let recommendations = Map.empty<FieldId, List.List<Recommendation>>();

  // Field Management
  public shared ({ caller }) func createField(
    name : Text,
    area : Float,
    cropType : Text,
    minMoisture : Float,
    maxMoisture : Float,
    location : Text,
  ) : async FieldId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };

    let fieldId = nextFieldId;
    nextFieldId += 1;

    let field : Field = {
      id = fieldId;
      name;
      area;
      cropType;
      minMoisture;
      maxMoisture;
      location;
    };

    fields.add(fieldId, field);
    fieldId;
  };

  public query ({ caller }) func getField(fieldId : FieldId) : async Field {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };

    switch (fields.get(fieldId)) {
      case (null) { Runtime.trap("Field does not exist") };
      case (?field) { field };
    };
  };

  public query ({ caller }) func getAllFields() : async [Field] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };

    fields.values().toArray().sort();
  };

  public shared ({ caller }) func updateField(fieldId : FieldId, name : Text, area : Float, cropType : Text, minMoisture : Float, maxMoisture : Float, location : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };

    switch (fields.get(fieldId)) {
      case (null) { Runtime.trap("Field does not exist") };
      case (_) {
        let updatedField : Field = {
          id = fieldId;
          name;
          area;
          cropType;
          minMoisture;
          maxMoisture;
          location;
        };
        fields.add(fieldId, updatedField);
      };
    };
  };

  public shared ({ caller }) func deleteField(fieldId : FieldId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };

    if (not fields.containsKey(fieldId)) { Runtime.trap("Field does not exist") };
    fields.remove(fieldId);
  };

  // Sensor Readings
  public shared ({ caller }) func recordSensorReading(fieldId : FieldId, moisture : Float, temperature : Float) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };

    if (not fields.containsKey(fieldId)) { Runtime.trap("Field does not exist") };
    let reading : SensorReading = {
      fieldId;
      timestamp = Time.now();
      moisture;
      temperature;
    };

    let fieldReadings = switch (sensorReadings.get(fieldId)) {
      case (null) { List.empty<SensorReading>() };
      case (?list) { list };
    };

    fieldReadings.add(reading);
    sensorReadings.add(fieldId, fieldReadings);
  };

  public query ({ caller }) func getSensorReadings(fieldId : FieldId) : async [SensorReading] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };

    switch (sensorReadings.get(fieldId)) {
      case (null) { [] };
      case (?list) { list.toArray().sort() };
    };
  };

  // Irrigation Scheduling
  public shared ({ caller }) func setIrrigationSchedule(fieldId : FieldId, startTime : Int, durationMinutes : Nat, activeDays : [Nat], isActive : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };

    if (not fields.containsKey(fieldId)) { Runtime.trap("Field does not exist") };
    let schedule : IrrigationSchedule = {
      fieldId;
      startTime;
      durationMinutes;
      activeDays;
      isActive;
    };

    irrigationSchedules.add(fieldId, schedule);
  };

  public query ({ caller }) func getIrrigationSchedule(fieldId : FieldId) : async IrrigationSchedule {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };

    switch (irrigationSchedules.get(fieldId)) {
      case (null) { Runtime.trap("No schedule for field") };
      case (?schedule) { schedule };
    };
  };

  // Irrigation Log
  public shared ({ caller }) func logIrrigationSession(fieldId : FieldId, waterAmount : Float, startTime : Int, endTime : ?Int, status : { #scheduled; #active; #completed; #cancelled }) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };

    if (not fields.containsKey(fieldId)) { Runtime.trap("Field does not exist") };
    let session : IrrigationSession = {
      fieldId;
      waterAmount;
      startTime;
      endTime;
      status;
    };

    let fieldSessions = switch (irrigationSessions.get(fieldId)) {
      case (null) { List.empty<IrrigationSession>() };
      case (?list) { list };
    };

    fieldSessions.add(session);
    irrigationSessions.add(fieldId, fieldSessions);
  };

  public query ({ caller }) func getIrrigationSessions(fieldId : FieldId) : async [IrrigationSession] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };

    switch (irrigationSessions.get(fieldId)) {
      case (null) { [] };
      case (?list) { list.toArray().sort() };
    };
  };

  // Alerts
  public query ({ caller }) func getAlerts(fieldId : FieldId) : async [Alert] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };

    switch (alerts.get(fieldId)) {
      case (null) { [] };
      case (?list) { list.toArray().sort() };
    };
  };

  public query ({ caller }) func getUnreadAlerts(fieldId : FieldId) : async [Alert] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };

    switch (alerts.get(fieldId)) {
      case (null) { [] };
      case (?list) {
        list.toArray().filter(func(a) { not a.isRead });
      };
    };
  };

  public query ({ caller }) func getAllAlerts() : async [Alert] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };

    let allAlerts = alerts.entries().flatMap(func((_, list)) { list.values() });
    allAlerts.toArray().sort();
  };

  public shared ({ caller }) func markAlertAsRead(alertId : Nat, fieldId : FieldId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };

    switch (alerts.get(fieldId)) {
      case (null) { Runtime.trap("No alerts for field") };
      case (?list) {
        let newListAlerts = list.map<Alert, Alert>(
          func(alert) {
            if (alert.id == alertId) {
              { alert with isRead = true };
            } else { alert };
          }
        );
        alerts.add(fieldId, newListAlerts);
      };
    };
  };

  // Recommendations
  public query ({ caller }) func getRecommendations(fieldId : FieldId) : async [Recommendation] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };

    switch (recommendations.get(fieldId)) {
      case (null) { [] };
      case (?list) { list.toArray().sort() };
    };
  };
};
