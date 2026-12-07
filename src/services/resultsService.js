import { supabase } from '../config/supabase';

// ---------- small helpers for showing dates ----------

// "Sat, Dec 5"
export function formatDay(value) {

    return new Date(value).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    });
}

// "6:00 PM"
export function formatTime(value) {

    return new Date(value).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit'
    });
}

// "Sat, Dec 5 · 6:00 – 8:00 PM"
export function formatOption(option) {

    return `${formatDay(option.start_time)} · ` +
        `${formatTime(option.start_time)} – ${formatTime(option.end_time)}`;
}

// "BP" from "Becky Pollard"
export function initials(name) {

    return (name || '?')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map(word => word[0].toUpperCase())
        .join('');
}

// ---------- participants ----------

// get everyone who joined an event and their answers
// participants table: id, event_id, user_id, full_name, is_guest
export async function getParticipants(eventId) {

    const result = await supabase
        .from('participants')
        .select('id, user_id, full_name, is_guest, availability(*)')
        .eq('event_id', eventId)
        .order('created_at');

    if (result.error) {
        return { data: [], error: result.error };
    }

    const rows = result.data || [];

    // make simple objects for screens
    const participants = rows.map(row => ({
        id: row.id,
        userId: row.user_id,
        isGuest: row.is_guest === true,
        name: row.full_name || 'Guest',
        answers: row.availability || [],
        hasResponded: (row.availability || []).length > 0
    }));

    return { data: participants, error: null };
}

// ---------- results ----------

// count available people for each time option
export function buildResults(timeOptions, participants) {

    const options = [...(timeOptions || [])].sort(
        (a, b) => new Date(a.start_time) - new Date(b.start_time)
    );

    const results = options.map(option => {

        let available = 0;
        let unavailable = 0;

        participants.forEach(person => {

            const answer = person.answers.find(
                item => item.time_option_id === option.id
            );

            if (!answer) {
                return;
            }

            if (answer.is_available) {
                available++;
            } else {
                unavailable++;
            }
        });

        return {
            option,
            available,
            unavailable,
            noAnswer: participants.length - available - unavailable
        };
    });

    // best option = most people available
    // if same number we keep the earlier one
    let bestIndex = -1;

    results.forEach((result, index) => {

        if (
            result.available > 0 &&
            (bestIndex === -1 ||
                result.available > results[bestIndex].available)
        ) {
            bestIndex = index;
        }
    });

    return { results, bestIndex };
}

// what one person answered for one option
// true = available, false = unavailable, null = no answer
export function answerFor(participant, optionId) {

    const answer = participant.answers.find(
        item => item.time_option_id === optionId
    );

    return answer ? answer.is_available : null;
}

// organizer picks final time
export async function confirmEvent(eventId, option) {

    return await supabase
        .from('events')
        .update({
            status: 'confirmed',
            confirmed_time: option.start_time
        })
        .eq('id', eventId)
        .select()
        .single();
}

// ---------- data for lists and calendar ----------

// how many joined and how many answered for each event
// gives { eventId: { total, responded } }
export async function getResponseCounts(eventIds) {

    const counts = {};

    eventIds.forEach(id => {
        counts[id] = { total: 0, responded: 0 };
    });

    if (!eventIds.length) {
        return counts;
    }

    const result = await supabase
        .from('participants')
        .select('event_id, availability(id)')
        .in('event_id', eventIds);

    (result.data || []).forEach(row => {

        const count = counts[row.event_id];

        if (!count) {
            return;
        }

        count.total++;

        if ((row.availability || []).length > 0) {
            count.responded++;
        }
    });

    return counts;
}

// event is ready when it is still open, someone joined,
// and everyone answered or the deadline passed
export function isReady(event, count) {

    if (event.status !== 'open' || !count || count.total === 0) {
        return false;
    }

    const everyoneAnswered = count.responded === count.total;

    const deadlinePassed =
        event.respond_by && new Date(event.respond_by) < new Date();

    return everyoneAnswered || Boolean(deadlinePassed);
}

// my events with their time options (for calendar)
export async function getMyEventsWithTimes() {

    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
        return { data: [], error: error || new Error('User not found') };
    }

    return await supabase
        .from('events')
        .select('*, time_options(*)')
        .eq('organizer_id', data.user.id);
}

// ---------- profile ----------

// get logged in user and profile row
export async function getMyProfile() {

    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
        return { data: null, error: error || new Error('User not found') };
    }

    const user = data.user;

    const result = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

    return {
        data: {
            id: user.id,
            email: result.data?.email || user.email,
            fullName:
                result.data?.full_name ||
                user.user_metadata?.full_name ||
                'GATHER user'
        },
        error: null
    };
}
