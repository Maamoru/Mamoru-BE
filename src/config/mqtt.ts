import mqtt, { type MqttClient } from "mqtt";

let mqttClient: MqttClient | null = null;

export function getMqttClient(): MqttClient | null {
  return mqttClient;
}

export function isMqttConnected(): boolean {
  return Boolean(mqttClient?.connected);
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
