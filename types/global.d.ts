import type { Collection, SlashCommandBuilder, PermissionFlagsBits } from "discord.js";

declare module "discord.js" {
  interface Client {
    commands: Collection<
      string,
      {
        helper: {
          open: boolean;
          permission: PermissionFlagsBits;
          category: string;
        };
        component: (...any) => void;
        description:string;
      }
    >;
  }
}