const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  SlashCommandBuilder,
  REST,
  Routes
} = require('discord.js');

const TOKEN = process.env.TOKEN;
const CLIENT_ID = '1508418782840881172';
const GUILD_ID = '1492290721691078788';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildMessages
  ],
  partials: [
    Partials.Message,
    Partials.Channel,
    Partials.Reaction
  ]
});

const reactionRoles = new Map();

const commands = [

  // إنشاء رول
  new SlashCommandBuilder()
    .setName('create-role')
    .setDescription('Create a role')
    .addStringOption(option =>
      option.setName('name')
        .setDescription('Role name')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('color')
        .setDescription('Hex color example #0000ff')
        .setRequired(false)),

  // إعطاء رول
  new SlashCommandBuilder()
    .setName('add-role')
    .setDescription('Add role to member')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('Select user')
        .setRequired(true))
    .addRoleOption(option =>
      option.setName('role')
        .setDescription('Select role')
        .setRequired(true)),
// إنشاء رياكشن رول
 // إضافة الخيارات للأمر في تعريف الـ SlashCommand
new SlashCommandBuilder()
    .setName('create-reaction')
    .setDescription('إنشاء قائمة رياكشن رول')
    .addStringOption(option => option.setName('title').setDescription('عنوان القائمة').setRequired(true))
    .addStringOption(option => option.setName('description').setDescription('محتوى القائمة').setRequired(true))
    .addStringOption(option => option.setName('emoji').setDescription('الإيموجي').setRequired(true))
    .addRoleOption(option => option.setName('role').setDescription('الرول المطلوب').setRequired(true)),

// --- داخل حدث interactionCreate ---

if (interaction.commandName === 'create-reaction') {
    const title = interaction.options.getString('title');
    const description = interaction.options.getString('description');
    const emoji = interaction.options.getString('emoji');
    const role = interaction.options.getRole('role');

    // إنشاء الـ Embed بناءً على مدخلاتك
    const embed = new EmbedBuilder()
        .setTitle(title)
        .setDescription(`${emoji} — ${role.name}\n\n${description}`)
        .setColor('#0b0f1a');

    const message = await interaction.channel.send({ embeds: [embed] });

    // استخراج الإيموجي الصحيح (يدعم العادي والمخصص)
    const emojiMatch = emoji.match(/<a?:\w+:(\d+)>/);
    const emojiToReact = emojiMatch ? emojiMatch[1] : emoji;

    await message.react(emojiToReact);

    // ربط الإيموجي بالرول (استخدم الـ ID الخاص بالرسالة + الإيموجي)
    reactionRoles.set(`${message.id}-${emojiToReact}`, role.id);

    await interaction.reply({ content: '✅ تم إنشاء القائمة بنجاح!', ephemeral: true });
}
  // add-role
  if (interaction.commandName === 'add-role') {

    const user = interaction.options.getMember('user');
    const role = interaction.options.getRole('role');

    await user.roles.add(role);

    return interaction.reply({
      content: `✅ تم إعطاء ${role} لـ ${user}`,
      ephemeral: true
    });
  }

  // create-reaction
  if (interaction.commandName === 'create-reaction') {

    const embed = new EmbedBuilder()
      .setTitle('Choose Your Favorite Team')
      .setDescription(`
<:blue:PUT_EMOJI_ID> — Blue Team
<:red:PUT_EMOJI_ID> — Red Team
<:black:PUT_EMOJI_ID> — Black Team
`)
      .setColor('#0b0f1a');

    const message = await interaction.channel.send({
      embeds: [embed]
    });

    // الإيموجيات والرولات
    const reactions = [

      {
        emoji: '<<:blue:1494397807996702772>PUT_EMOJI_ID>',
        roleName: 'Blue Team'
      },

      {
        emoji: '<<a:red:1346354497810726941>PUT_EMOJI_ID>',
        roleName: 'Red Team'
      },

      {
        emoji: '<<:black:1486558621348397117>PUT_EMOJI_ID>',
        roleName: 'Black Team'
      }

    ];

    for (const r of reactions) {

      let role = interaction.guild.roles.cache.find(
        x => x.name === r.roleName
      );

      // إذا الرول مو موجود يسويه
      if (!role) {

        role = await interaction.guild.roles.create({
          name: r.roleName
        });

      }

      // تخزين الرولات
      reactionRoles.set(
        `${message.id}-${r.emoji}`,
        role.id
      );

      // استخراج الايموجي
      const emojiId = r.emoji.split(':')[2].replace('>', '');

      await message.react(emojiId);

    }

    interaction.reply({
      content: '✅ تم إنشاء الرياكشن رول',
      ephemeral: true
    });

  }

});

// إضافة الرول
client.on('messageReactionAdd', async (reaction, user) => {

  if (user.bot) return;

  const key =
    `${reaction.message.id}-<:${reaction.emoji.name}:${reaction.emoji.id}>`;

  const roleId = reactionRoles.get(key);

  if (!roleId) return;

  const member =
    await reaction.message.guild.members.fetch(user.id);

  await member.roles.add(roleId);

});

// إزالة الرول
client.on('messageReactionRemove', async (reaction, user) => {

  if (user.bot) return;

  const key =
    `${reaction.message.id}-<:${reaction.emoji.name}:${reaction.emoji.id}>`;

  const roleId = reactionRoles.get(key);

  if (!roleId) return;

  const member =
    await reaction.message.guild.members.fetch(user.id);

  await member.roles.remove(roleId);

});

client.login(process.env.TOKEN);