require("dotenv").config();

const { App } = require("@slack/bolt");

const app = new App ({
    token: process.env.SLACK_BOT_TOKEN,
    appToken: process.env.SLACK_APP_TOKEN,
    socketMode: true
});

const Roasts = [
    "{target} writes code so clean it's suspicious. Nobody's code is that clean. What are you hiding?",
    "{target} still has 47 browser tabs open from 2024. One of them is probably load-bearing.",
    "{target}'s commit messages read like a diary entry. 'fixed stuff. feeling better now.'",
    "I've seen {target} 'quickly check Slack' turn into a 45-minute philosophical debate about emoji reactions.",
    "{target} once put a meeting in the calendar to discuss scheduling another meeting.",
    "{target}'s desktop background is a screenshot of their old desktop, which was also a screenshot.",
    "{target} says 'I'll just push a small fix' the way other people say 'famous last words.'",
    "{target} has a 'quick call' that has never once been quick.",
    "{target}'s to-do list has an item from three sprints ago that just says 'that thing.'",
    "{target} treats Ctrl+S like a cardio workout — once every couple hours, out of breath.",
    "{target} definitely has more browser bookmarks than actual friends. Both numbers are concerning.",
    "{target}'s code reviews consist entirely of the word 'nit:' followed by something that is not a nit.",
];

const Excuses = [
    "It's not a bug, it's an undocumented feature I'm still documenting.",
    "The Wi-Fi in my brain was down for scheduled maintenance.",
    "I was deep in a meeting that could have been an email that could have been silence.",
    "My rubber duck gave me some really bad advice and I trusted it.",
    "Mercury is in retrograde and so, frankly, is my motivation.",
    "The code compiled on my machine, which is the only machine that matters, legally.",
    "I got sucked into a 20-tab research spiral about something completely unrelated.",
    "A squirrel outside my window made unsettling eye contact and I had to process that.",
    "I was waiting for a sign from the universe. The universe has not replied.",
    "It's technically done, in the sense that entropy is technically a process.",
    "I refactored it into a state of pure potential, unburdened by function.",
    "My keyboard's spacebar has been making a concerning sound and I couldn't focus.",
    "I was busy achieving inbox negative-four, which is worse than zero, don't ask.", 
];

const Fortunes = [
    "Your code will compile on the first try today. Do not get used to this.",
    "A great refactor is coming. So is the meeting where someone asks why you did it.",
    "The bug you cannot find is hiding in the file you are most confident about.",
    "Beware of Friday deploys. They remember, and they do not forgive.",
    "You will open a 47th tab. It will not be the answer either.",
    "Someone will say 'quick question' today. It will not be quick.",
    "Your rubber duck sees more than it lets on.",
    "The semicolon you're missing is exactly where you'd least expect it.",
    "Today's lucky numbers are 200, 404, and whichever port is already in use.",
    "You will git push before you git pull. Grumbly has already accepted this.",
    "Trust the process. Do not trust that one dependency you installed at 2am.",
    "A wild merge conflict will appear. It is not, in fact, super effective.",
];

const Hype = [
    "{target} is out here shipping code while the rest of us are still finding the repo.",
    "{target} just walked into the sprint like they personally invented agile.",
    "Legends will speak of the day {target} closed FOUR tickets before lunch.",
    "{target} debugged that thing in one pass. ONE. PASS.",
    "Somewhere, a server is running smoother because {target} exists.",
    "{target} said 'let me just check something real quick' and actually meant it.",
    "{target}'s pull requests come with zero merge conflicts. Sorcery. Pure sorcery.",
    "Give {target} a round of applause — or at minimum, three clapping emoji.",
    "{target} turned a 'quick fix' into an ACTUAL quick fix. Unheard of.",
    "{target} is basically the human equivalent of a green CI pipeline.",
];

const Grumbles = [
    "Fine. Here you go.",
    "I was doing something else, but sure, whatever.",
    "This better be worth the interruption.",
    "*sigh* Alright, hold on.",
    "You again. Okay, okay.",
];

function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
}

let userCache = null;
let userCacheExpiresAt = 0;

async function getWorkspaceUsers(client) {
    const now = Date.now();
    if (userCache && now < userCacheExpiresAt) {
        return userCache;
    }
    const members = [];
    let cursor;
    do {
        const res = await client.users.list({ cursor, limit: 200 });
        members.push(...res.members);
        cursor = res.response_metadata && res.response_metadata.next_cursor;
    } while (cursor);

    userCache = members.filter((m) => !m.deleted && !m.is_bot);
    userCacheExpiresAt = now + 5 * 60 * 1000;
    return userCache;
}

async function resolveTarget(client, commandText, fallbackUserId) {
    const text = (commandText || "").trim();
    
    const mentionMatch = text.match(/^<@([A-Z0-9]+)(\|[^>]+)?>$/i);
    if (mentionMatch) {
        return { mention: `<@${mentionMatch[1]}>`, found: true };
    }

    if (text.length > 0) {
        const query = text.replace(/^@/, "").toLowerCase();
        const users = await getWorkspaceUsers(client);
        const match = users.find((u) => {
            const displayName = (u.profile.display_name || "").toLowerCase();
            const realName = (u.profile.real_name || "").toLowerCase();
            return (
                u.name.toLowerCase() === query ||
                displayName === query ||
                realName === query
            );
        });
        if (match) {
            return { mention: `<@${match.id}>`, found: true };
        }

        return{ mention: null, found: false, query: text };
    }

    return { mention: `<@${fallbackUserId}>`, found: true };
}

app.command("/grumble-roast", async ({ ack, respond, command }) => {
    await ack();
    const resolved = await resolveTarget(client, command.text, command.user_id);
    if (!resolved.found) {
        await respond(`Couldn't find anyone named "${resolved.query}" in this workspace. Try just their first name.`);
        return;
    }
    const line = pick(Roasts).replaceAll("{target}", resolved.mention);
    await respond(`${pick(Grumbles)}\n🔥 ${line}`);
});

app.command("/grumble-excuse", async ({ ack, respond, command }) => {
    await ack();
    const num = Math.floor(1000 + Math.random() * 9000);
    await respond(`${pick(Grumbles)}\n📋 Excuse #${num}: ${pick(Excuses)}`);
});

app.command("/grumble-fortune", async ({ ack, respond }) => {
    await ack();
    await respond(`🥠 ${pick(Fortunes)}`);
});

app.command("/grumble-hype", async ({ ack, respond, command }) => {
    await ack();
    const resolved = await resolveTarget(client, command.text, command.user_id);
    if (!resolved.found) {
        await respond(`Couldn't find anyone named "${resolved.query}" in this workspace. Try just their first name.`);
        return;
    }
    const line = pick(Hype).replace("{target}", target).replace("{target}", target);
    await respond(`🎉📣 ${line} 📣🎉`);
});

(async () => {
    await app.start();
    console.log("Grumble is coming to life!");
})();