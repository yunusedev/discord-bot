import path from "path";
import { dirname } from "./commandHandler";
import fs from "fs";
import type { Client, Events } from "discord.js";
export async function eventHandler(client: Client) {
  const eventFilesPath = path.join(dirname, "../events");
  const eventFiles = fs.readdirSync(eventFilesPath);
  for (const f of eventFiles) {
    const getFilePath = path.join(dirname, "../events/" + f);
    const file_current: {
      default: {
        type: "on" | "once";
        event: Events;
        component: (...args: any[]) => void;
        description?: string;
      };
    } = await import(getFilePath);
    const file = file_current.default;
    if (file.type == "on") {
      client.on(file.event as string, (...args) => file.component(...args));
    } else if (file.type == "once") {
      client.once(file.event as string, (...args) => file.component(...args));
    }
  }
}
