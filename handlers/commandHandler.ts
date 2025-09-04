import { REST, Routes, type Client, type PermissionFlags, type SlashCommandBuilder } from "discord.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { token, id } from "../configs/config.json"
const __filename = fileURLToPath(import.meta.url);
export const dirname = path.dirname(__filename);

export async function commandHandler(client: Client) {
  const commandsPath = path.join(dirname, "../commands");
  const commandFolder = fs.readdirSync(commandsPath);
  let allCommands = [];
  for (const folder of commandFolder) {
    const commandsFiles = path.join(dirname, "../commands/" + folder);
    const commandFile = fs.readdirSync(commandsFiles);
    for (const file of commandFile) {
      const filePath = path.join(dirname, `../commands/${folder}/${file}`);
      const getFile = await import(filePath);
      const content = getFile.default;
      if ("data" in content && "component" in content) {
        client.commands.set(content.data.name, {
          component: content.component,
          helper: content.helper,
          description: content.data.description
        });
        allCommands.push(content.data.toJSON())
      }
    }
  }
  const rest = new REST({ version: "10" }).setToken(token);
  try {
    await rest.put(
        Routes.applicationGuildCommands(id, "1147511811571208212"),
        {
            body: allCommands
        }
    )
  } catch(e) {
    console.error(e)
  }
}
