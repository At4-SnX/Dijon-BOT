import {
    Client,
    GatewayIntentBits,
    Partials,
    PermissionsBitField
} from "discord.js";

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ],
    partials: [Partials.Channel]
});

const TOKEN = process.env.TOKEN;
const ROLE_ID = process.env.ROLE_ID;
const PREFIX = "Dijon.ban";

client.once("ready", () => {
    console.log(`${client.user.tag} connecté.`);
});

client.on("messageCreate", async (message) => {
    if (message.author.bot) return;
    if (!message.guild) return;

    if (message.content !== `${PREFIX}ban`) return;

    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
        return message.reply("Tu n'as pas la permission.");
    }

    const role = message.guild.roles.cache.get(ROLE_ID);

    if (!role) {
        return message.reply("Rôle introuvable.");
    }

    let banned = 0;

    await message.reply(`Début du bannissement de ${role.members.size} membres...`);

    for (const member of role.members.values()) {
        try {
            try {
                await member.send(
`Bonjour,

Vous avez été banni du serveur.

Si vous pensez qu'il s'agit d'une erreur, contactez l'administration.`
                );
            } catch {}

            await message.guild.members.ban(member.id, {
                reason: "Bannissement automatique"
            });

            banned++;

            // Évite les gros rate limits
            await new Promise(resolve => setTimeout(resolve, 300));

        } catch (err) {
            console.log(`Impossible de bannir ${member.user.tag}`);
        }
    }

    await message.channel.send(`✅ ${banned} membres bannis.`);
});

client.login(TOKEN);