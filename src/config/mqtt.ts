import { EventEmitter } from "node:events";
import mqtt, { type MqttClient } from "mqtt";

export interface HardwareButtonEvent {
  deviceId: string;
  button: "RED" | "BLUE" | "YELLOW" | "GREEN";
  action: "PRESS" | "RELEASE";
  timestamp: string;
}

export const mqttEvents = new EventEmitter();

let mqttClient: MqttClient | null = null;
let lastDeviceHeartbeatAt: string | null = null;
let lastDeviceOnline = false;

export function getMqttClient(): MqttClient | null {
  return mqttClient;
}

export function isMqttConnected(): boolean {
  return Boolean(mqttClient?.connected);
}

export function getLastDeviceHeartbeatAt(): string | null {
  return lastDeviceHeartbeatAt;
}

export function isHardwareDeviceOnline(): boolean {
  if (!isMqttConnected() || !lastDeviceOnline || !lastDeviceHeartbeatAt) {
    return false;
  }
  const ageMs = Date.now() - new Date(lastDeviceHeartbeatAt).getTime();
  return ageMs <= 45_000;
}

function parseButtonPayload(
  topic: string,
  payloadBuffer: Buffer,
): HardwareButtonEvent | null {
  const parts = topic.split("/");
  const deviceId = parts[2] ?? "unknown";
  const rawText = payloadBuffer.toString("utf8").trim();

  try {
    const parsed = JSON.parse(rawText) as {
      button?: string;
      action?: string;
    };
    const button = parsed.button?.toUpperCase();
    const action = (parsed.action ?? "PRESS").toUpperCase();

    if (
      (button === "RED" ||
        button === "BLUE" ||
        button === "YELLOW" ||
        button === "GREEN") &&
      (action === "PRESS" || action === "RELEASE")
    ) {
      return {
        deviceId,
        button,
        action,
        timestamp: new Date().toISOString(),
      };
    }
  } catch {
    const normalized = rawText.toUpperCase();
    if (
      normalized === "RED" ||
      normalized === "BLUE" ||
      normalized === "YELLOW" ||
      normalized === "GREEN"
    ) {
      return {
        deviceId,
        button: normalized,
        action: "PRESS",
        timestamp: new Date().toISOString(),
      };
    }
  }

  return null;
}

export function connectMqtt(): MqttClient | null {
  const brokerUrl = process.env.MQTT_BROKER_URL;
  if (!brokerUrl) {
    return null;
  }

  if (mqttClient) {
    return mqttClient;
  }

  mqttClient = mqtt.connect(brokerUrl, {
    clientId: process.env.MQTT_CLIENT_ID || `mamoru-be-${Date.now()}`,
    username: process.env.MQTT_USERNAME || undefined,
    password: process.env.MQTT_PASSWORD || undefined,
    reconnectPeriod: 5000,
  });

  mqttClient.on("connect", () => {
    console.log(`[mqtt] connected to ${brokerUrl}`);
    mqttClient?.subscribe([
      "mamoru/device/+/button",
      "mamoru/device/+/status",
    ]);
  });

  mqttClient.on("message", (topic, payload) => {
    if (topic.endsWith("/status")) {
      const rawText = payload.toString("utf8").trim();
      try {
        const parsed = JSON.parse(rawText) as { online?: boolean };
        lastDeviceOnline = parsed.online !== false;
      } catch {
        lastDeviceOnline = rawText.toLowerCase() !== "offline";
      }
      if (lastDeviceOnline) {
        lastDeviceHeartbeatAt = new Date().toISOString();
      }
      return;
    }

    if (topic.endsWith("/button")) {
      lastDeviceOnline = true;
      lastDeviceHeartbeatAt = new Date().toISOString();
      const event = parseButtonPayload(topic, payload);
      if (event) {
        mqttEvents.emit("button", event);
      }
    }
  });

  mqttClient.on("error", (error) => {
    console.error("[mqtt] error:", error.message);
  });

  return mqttClient;
}

export async function disconnectMqtt(): Promise<void> {
  if (!mqttClient) {
    return;
  }

  await new Promise<void>((resolve) => {
    mqttClient?.end(false, {}, () => {
      mqttClient = null;
      resolve();
    });
  });
}
