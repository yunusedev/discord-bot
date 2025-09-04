import {
    Client,
    Collection,
    GatewayIntentBits
} from "discord.js";
import { token } from "./configs/config.json";
import { commandHandler } from "./handlers/commandHandler";
import { eventHandler } from "./handlers/eventHandler";
import { connectMongoose } from "./database/connection";
import { commandEventHandler } from "./handlers/commandEventHandler";
import { Quick } from "./database/quick";
const client = new Client({ intents: Object.values(GatewayIntentBits) as [] });

// Handlers //
commandHandler(client)
eventHandler(client)
commandEventHandler(client)
connectMongoose()
// Handlers //

client.commands = new Collection()

client.login(token)