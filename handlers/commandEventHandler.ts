import path from "path";
import fs from "fs";
import { dirname } from "./commandHandler";
import type { Client, Events } from "discord.js";

export async function commandEventHandler(client: Client) {
  const getFolderPath = path.join(dirname, "../commandEvents");
  const getFolder = fs.readdirSync(getFolderPath);
  for (const folder of getFolder) {
    const getFilesPath = path.join(dirname, "../commandEvents/" + folder);
    const getFiles = fs.readdirSync(getFilesPath);
    for (const file of getFiles) {
      const getFilePath = path.join(
        dirname,
        `../commandEvents/${folder}/${file}`
      );
      const content: {
        default: {
          type: "on" | "once";
          event: Events;
          component: (...args: any) => void;
        };
      } = await import(getFilePath);
      const contentDefault = content.default;
      if (contentDefault.type == "on") {
        client.on(contentDefault.event as string, (...args: any) =>
          contentDefault.component(...args)
        );
      } else if (contentDefault.type == "once") {
        client.once(contentDefault.event as string, (...args: any) =>
          contentDefault.component(...args)
        );
      }
    }
  }
}
