import { useEffect, useEffectEvent, useReducer, useState } from 'react'
import { playVoiceSound, type VoiceSound } from '../utils/voiceSounds'

export type FriendId = 'Noah' | 'Sacha'
export type MemberId = 'you' | 'Mila' | FriendId
export type DemoMenu = 'limit' | 'kick' | 'ban' | 'unban' | 'transfer'
export type DemoAction = 'lock' | 'claim' | 'record' | DemoMenu

export type DemoReply =
    | { kind: 'idle' | 'left' | 'connecting' | 'created' | 'notInRoom' | 'notOwner' | 'locked' | 'unlocked' | 'nobody' | 'nobodyBanned' | 'alreadyOwner' | 'ownerPresent' | 'claimed' | 'recording' | 'recorded' }
    | { kind: DemoMenu }
    | { kind: 'limitSet', limit: number }
    | { kind: 'kicked' | 'banned' | 'unbanned' | 'transferred' | 'ownerLeft', name: FriendId }

type DemoState = {
    phase: 'idle' | 'connecting' | 'connected'
    owner: MemberId
    members: MemberId[]
    banned: FriendId[]
    /** Friends who already came once: they take longer to come back. */
    seen: FriendId[]
    limit: number | null
    locked: boolean
    recording: boolean
    menu: DemoMenu | null
    reply: DemoReply
}

type DemoEvent =
    | { type: 'connect' | 'created' | 'leave' | 'ownerLeaves' }
    | { type: 'arrive', friend: FriendId }
    | { type: 'press', action: DemoAction }
    | { type: 'setLimit', limit: number }
    | { type: 'pick', friend: FriendId }

const FRIENDS: readonly FriendId[] = ['Noah', 'Sacha']

const MOVE_DELAY_MS = 1000
const FIRST_ARRIVAL_DELAY_MS = 1200
const RETURN_DELAY_MS = 5000
const OWNER_LEAVES_DELAY_MS = 4000

/** Before the visitor joins: Mila's room, as an example. */
const IDLE_STATE: DemoState = {
    phase: 'idle',
    owner: 'Mila',
    members: ['Mila', 'Noah', 'Sacha'],
    banned: [],
    seen: [],
    limit: 5,
    locked: false,
    recording: true,
    menu: null,
    reply: { kind: 'idle' },
}

export function friendsIn(members: MemberId[]): FriendId[] {
    return FRIENDS.filter((friend) => members.includes(friend))
}

/** What a panel button does, under the same rules as the bot. */
function press(state: DemoState, action: DemoAction): DemoState {
    const answer = (reply: DemoReply, changes: Partial<DemoState> = {}): DemoState => ({ ...state, menu: null, ...changes, reply })

    if (state.phase !== 'connected') {
        return answer({ kind: 'notInRoom' })
    }

    if (action === 'record') {
        return answer({ kind: state.recording ? 'recorded' : 'recording' }, { recording: !state.recording })
    }

    if (action === 'claim') {
        if (state.owner === 'you') {
            return answer({ kind: 'alreadyOwner' })
        }
        return state.members.includes(state.owner) ? answer({ kind: 'ownerPresent' }) : answer({ kind: 'claimed' }, { owner: 'you' })
    }

    if (state.owner !== 'you') {
        return answer({ kind: 'notOwner' })
    }

    if (action === 'lock') {
        return answer({ kind: state.locked ? 'unlocked' : 'locked' }, { locked: !state.locked })
    }

    if (action === 'unban' && state.banned.length === 0) {
        return answer({ kind: 'nobodyBanned' })
    }

    if (action !== 'unban' && action !== 'limit' && friendsIn(state.members).length === 0) {
        return answer({ kind: 'nobody' })
    }

    return answer({ kind: action }, { menu: action })
}

function pick(state: DemoState, friend: FriendId): DemoState {
    const members = state.members.filter((member) => member !== friend)

    switch (state.menu) {
        case 'kick':
            return { ...state, menu: null, members, reply: { kind: 'kicked', name: friend } }
        case 'ban':
            return { ...state, menu: null, members, banned: [...state.banned, friend], reply: { kind: 'banned', name: friend } }
        case 'unban':
            return { ...state, menu: null, banned: state.banned.filter((id) => id !== friend), reply: { kind: 'unbanned', name: friend } }
        case 'transfer':
            return { ...state, menu: null, owner: friend, reply: { kind: 'transferred', name: friend } }
        default:
            return state
    }
}

function reducer(state: DemoState, event: DemoEvent): DemoState {
    switch (event.type) {
        case 'connect':
            return { ...IDLE_STATE, phase: 'connecting', reply: { kind: 'connecting' } }
        case 'created':
            return { ...IDLE_STATE, phase: 'connected', owner: 'you', members: ['you'], limit: null, recording: false, reply: { kind: 'created' } }
        case 'leave':
            return { ...IDLE_STATE, reply: { kind: 'left' } }
        case 'arrive':
            return { ...state, members: [...state.members, event.friend], seen: [...state.seen.filter((id) => id !== event.friend), event.friend] }
        case 'ownerLeaves': {
            const { owner } = state
            if (owner !== 'Noah' && owner !== 'Sacha') {
                return state
            }
            return { ...state, members: state.members.filter((member) => member !== owner), reply: { kind: 'ownerLeft', name: owner } }
        }
        case 'press':
            return press(state, event.action)
        case 'setLimit':
            return { ...state, menu: null, limit: event.limit, reply: { kind: 'limitSet', limit: event.limit } }
        case 'pick':
            return pick(state, event.friend)
    }
}

/** Runs `callback` once `trigger` has stayed the same, and truthy, for `delay`. */
function useDelayedEvent(trigger: string | boolean | undefined, delay: number, callback: () => void) {
    const onElapsed = useEffectEvent(callback)

    useEffect(() => {
        if (!trigger) {
            return
        }

        const timeout = setTimeout(() => onElapsed(), delay)
        return () => clearTimeout(timeout)
    }, [trigger, delay])
}

/**
 * The home page's playable voice room. Everything happens in the browser: no
 * request, no microphone. Two friends join the visitor's room and come back
 * after a kick, unless the room is locked or full, or they are banned. A friend
 * who is given the room leaves it, which is what makes Claim usable.
 */
export function useVoiceRoomDemo() {
    const [state, dispatch] = useReducer(reducer, IDLE_STATE)
    const [muted, setMuted] = useState(false)
    const { phase, owner, members, banned, seen, limit, locked, recording, menu } = state

    const connected = phase === 'connected'
    // Voicey joins the room to record it, and takes a place like anyone else.
    const occupants = members.length + (recording ? 1 : 0)
    const canEnter = connected && !locked && (limit === null || occupants < limit)
    const nextFriend = canEnter
        ? FRIENDS.find((friend) => !members.includes(friend) && !banned.includes(friend) && friend !== owner)
        : undefined
    const nextFriendDelay = nextFriend && seen.includes(nextFriend) ? RETURN_DELAY_MS : FIRST_ARRIVAL_DELAY_MS
    const friendOwnerPresent = connected && owner !== 'you' && members.includes(owner)

    // One pending event at most per kind, each with the sound it makes.
    useDelayedEvent(phase === 'connecting', MOVE_DELAY_MS, () => emit({ type: 'created' }, 'move'))
    useDelayedEvent(nextFriend, nextFriendDelay, () => {
        if (nextFriend) {
            emit({ type: 'arrive', friend: nextFriend }, 'join')
        }
    })
    useDelayedEvent(friendOwnerPresent, OWNER_LEAVES_DELAY_MS, () => emit({ type: 'ownerLeaves' }, 'leave'))

    function emit(event: DemoEvent, sound?: VoiceSound) {
        dispatch(event)
        if (sound && !muted) {
            playVoiceSound(sound)
        }
    }

    return {
        state,
        occupants,
        muted,
        toggleMuted: () => setMuted(!muted),
        join: () => {
            if (phase === 'idle') {
                emit({ type: 'connect' }, 'join')
            }
        },
        leave: () => emit({ type: 'leave' }, 'leave'),
        press: (action: DemoAction) => {
            const recordingSound = recording ? 'leave' : 'join'
            emit({ type: 'press', action }, connected && action === 'record' ? recordingSound : undefined)
        },
        setLimit: (value: number) => emit({ type: 'setLimit', limit: value }),
        pick: (friend: FriendId) => emit({ type: 'pick', friend }, menu === 'kick' || menu === 'ban' ? 'leave' : undefined),
    }
}
