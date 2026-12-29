import type { DashboardTranscript, TranscriptMessage } from '../types'
import { laneColor } from '../utils/recordings'
import type { Locale } from './seoRoutes'

/**
 * The conversation of the demo: the text chat of the room recorded in
 * `demoRecording`, on the same evening.
 *
 * Imported by the demo page only, and left out of `config/index.ts`: its texts
 * would otherwise end up in a chunk that other pages load.
 */

const LINA = '290100000000000001'
const MILO = '290100000000000002'
const NORA = '290100000000000003'
const ZED = '290100000000000501'
const MODERATION_ROLE = '290100000000000010'
const LOG_CHANNEL = '290100000000000020'

const SCOREBOARD_PATH = '/demo/images/ranked-score.png'

type DemoTexts = {
    guildName: string
    moderationRole: string
    logChannel: string
    opening: string
    onMyWay: string
    almostThere: string
    pollQuestion: string
    pollAnswers: [string, string, string]
    pollVote: string
    firstWin: string
    scoreboardAlt: string
    provocation: string
    calmDown: string
    insult: string
    recording: string
    report: string
    evidence: string
    goodNight: string
}

const TEXTS: Record<Locale, DemoTexts> = {
    fr: {
        guildName: 'Serveur de démo',
        moderationRole: 'Modération',
        logChannel: 'logs-vocal',
        opening: 'Salon ouvert, on part sur du **classé** ce soir 🎮',
        onMyWay: 'J\'arrive, je termine ma partie',
        almostThere: 'Pareil, 2 minutes',
        pollQuestion: 'On fait combien de parties ?',
        pollAnswers: ['Deux, tranquille', 'Jusqu\'à la promotion', 'Toute la nuit'],
        pollVote: 'Votez vite, je lance la file',
        firstWin: 'Première gagnée, regardez-moi ce score',
        scoreboardAlt: 'Tableau des scores : victoire 13 à 9',
        provocation: `Avec <@${MILO}> dans l'équipe, c'est un miracle`,
        calmDown: 'On se calme, c\'est qu\'un jeu',
        insult: 'Désinstalle, ||espèce de boulet||. Et la prochaine fois que tu rejoins, je te fais virer du serveur',
        recording: 'J\'ai lancé un enregistrement, la modération écoutera',
        report: `<@&${MODERATION_ROLE}> tout est dans <#${LOG_CHANNEL}> :\n- l'enregistrement du vocal\n- cette conversation, dès que le salon sera fermé`,
        evidence: 'Merci Lina',
        goodNight: 'Bonne soirée tout le monde 👋',
    },
    en: {
        guildName: 'Demo server',
        moderationRole: 'Moderation',
        logChannel: 'voice-logs',
        opening: 'Room is open, we\'re playing **ranked** tonight 🎮',
        onMyWay: 'On my way, just finishing my game',
        almostThere: 'Same, 2 minutes',
        pollQuestion: 'How many games tonight?',
        pollAnswers: ['Two, nice and easy', 'Until we rank up', 'All night long'],
        pollVote: 'Vote now, I\'m starting the queue',
        firstWin: 'First one\'s a win, look at that score',
        scoreboardAlt: 'Scoreboard: 13 to 9 victory',
        provocation: `With <@${MILO}> on the team, that's a miracle`,
        calmDown: 'Easy now, it\'s just a game',
        insult: 'Uninstall, ||you dead weight||. And next time you join, I\'ll get you kicked from the server',
        recording: 'I started a recording, the moderators will listen to it',
        report: `<@&${MODERATION_ROLE}> it's all in <#${LOG_CHANNEL}>:\n- the voice recording\n- this conversation, once the room is closed`,
        evidence: 'Thanks Lina',
        goodNight: 'Good night everyone 👋',
    },
}

/** An initial on the colour of the member's track in the recording demo. */
function letterAvatar(letter: string, index: number): string {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">'
        + `<rect width="40" height="40" fill="${laneColor(index)}"/>`
        + `<text x="20" y="27" text-anchor="middle" font-family="sans-serif" font-size="19" font-weight="800" fill="#0B1220">${letter}</text>`
        + '</svg>'

    return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

function user(id: string, displayName: string, index: number): DashboardTranscript['users'][string] {
    return {
        id,
        username: displayName.toLowerCase(),
        displayName,
        avatarUrl: letterAvatar(displayName[0], index),
        color: null,
        bot: false,
        verifiedBot: false,
    }
}

/** `time` is the UTC time of the day, `20:14:00`. */
function message(id: string, authorId: string, time: string, content: string, details: Partial<TranscriptMessage> = {}): TranscriptMessage {
    return {
        id,
        type: 0,
        authorId,
        createdAt: `2026-04-12T${time}.000Z`,
        editedAt: null,
        content,
        flags: 0,
        attachments: [],
        embeds: [],
        components: [],
        stickers: [],
        reply: null,
        command: null,
        reactions: [],
        poll: null,
        forwarded: [],
        ...details,
    }
}

const reaction = (name: string, count: number) => ({ emoji: { id: null, name }, count })

function buildTranscript(texts: DemoTexts): DashboardTranscript {
    return {
        source: 'demo',
        sourceMessageUrl: null,
        voiceRoomId: '1189200012345678901',
        voiceRoomName: 'Ranked Trio',
        guildId: '290100000000000000',
        guildName: texts.guildName,
        ownerId: LINA,
        openedAt: '2026-04-12T19:58:00.000Z',
        closedAt: '2026-04-12T20:41:00.000Z',
        incomplete: false,
        users: {
            [LINA]: user(LINA, 'Lina', 0),
            [MILO]: user(MILO, 'Milo', 1),
            [NORA]: user(NORA, 'Nora', 2),
            [ZED]: user(ZED, 'Zed', 3),
        },
        roles: { [MODERATION_ROLE]: { name: texts.moderationRole, color: null } },
        channels: { [LOG_CHANNEL]: { name: texts.logChannel, voice: false } },
        messages: [
            message('1', LINA, '19:58:40', texts.opening, { reactions: [reaction('🔥', 2)] }),
            message('2', MILO, '19:59:10', texts.onMyWay),
            message('3', NORA, '19:59:32', texts.almostThere),
            message('4', LINA, '20:01:05', '', {
                poll: {
                    question: texts.pollQuestion,
                    answers: [
                        { text: texts.pollAnswers[0], emoji: { id: null, name: '😌' }, votes: 1 },
                        { text: texts.pollAnswers[1], emoji: { id: null, name: '🏆' }, votes: 3 },
                        { text: texts.pollAnswers[2], emoji: { id: null, name: '🌙' }, votes: 0 },
                    ],
                },
            }),
            message('5', LINA, '20:01:20', texts.pollVote),
            message('6', NORA, '20:11:48', texts.firstWin, {
                attachments: [{
                    id: '1',
                    name: 'ranked-score.png',
                    url: SCOREBOARD_PATH,
                    contentType: 'image/png',
                    size: 0,
                    width: 960,
                    height: 420,
                    spoiler: false,
                    description: texts.scoreboardAlt,
                }],
                reactions: [reaction('🎉', 3), reaction('👀', 1)],
            }),
            message('7', ZED, '20:12:20', texts.provocation),
            message('8', MILO, '20:12:51', texts.calmDown, {
                type: 19,
                reply: { messageId: '7', authorId: ZED, content: texts.provocation },
            }),
            message('9', ZED, '20:13:26', texts.insult, { editedAt: '2026-04-12T20:13:58.000Z' }),
            message('10', LINA, '20:14:12', texts.recording),
            message('11', LINA, '20:16:03', texts.report, { reactions: [reaction('✅', 1)] }),
            message('12', MILO, '20:16:30', texts.evidence),
            message('13', NORA, '20:40:22', texts.goodNight),
        ],
        files: [],
    }
}

export const DEMO_TRANSCRIPTS: Record<Locale, DashboardTranscript> = {
    fr: buildTranscript(TEXTS.fr),
    en: buildTranscript(TEXTS.en),
}
