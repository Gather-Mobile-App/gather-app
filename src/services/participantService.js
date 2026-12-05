import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../config/supabase';

const GUEST_ID_KEY = '@gather_guest_id';

// Shared Supabase schema table names
const PARTICIPANTS_TABLE = 'participants';
const AVAILABILITY_TABLE = 'availability';

function isMissingSchemaObjectError(error) {
    if (!error) return false;
    const code = error.code || '';
    const message = (error.message || '').toLowerCase();
    return (
        code === 'PGRST204' ||
        code === 'PGRST205' ||
        code === '42P01' ||
        code === '42703' ||
        message.includes('schema cache') ||
        message.includes('does not exist')
    );
}

export async function getOrCreateGuestId() {
    let guestId = await AsyncStorage.getItem(GUEST_ID_KEY);
    if (!guestId) {
        guestId = `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        await AsyncStorage.setItem(GUEST_ID_KEY, guestId);
    }
    return guestId;
}

export async function getCurrentUser() {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data?.user) {
        return null;
    }
    return data.user;
}

export async function findEventByCode(code) {
    const normalizedCode = (code || '').trim().toUpperCase();

    if (normalizedCode.length !== 6) {
        return {
            data: null,
            error: new Error('Please enter a 6-character event code.')
        };
    }

    const { data, error } = await supabase
        .from('events')
        .select('*, time_options(*)')
        .eq('event_code', normalizedCode)
        .maybeSingle();

    if (error) {
        return { data: null, error };
    }

    if (!data) {
        return {
            data: null,
            error: new Error('No event found with that code.')
        };
    }

    return { data, error: null };
}

export async function getExistingParticipant(eventId, { asGuest = false } = {}) {
    const user = await getCurrentUser();
    const guestId = await getOrCreateGuestId();

    if (!asGuest && user?.id) {
        const { data, error } = await supabase
            .from(PARTICIPANTS_TABLE)
            .select('*')
            .eq('event_id', eventId)
            .eq('user_id', user.id)
            .maybeSingle();

        return { data, error, user, guestId };
    }

    const { data, error } = await supabase
        .from(PARTICIPANTS_TABLE)
        .select('*')
        .eq('event_id', eventId)
        .eq('guest_id', guestId)
        .maybeSingle();

    return { data, error, user, guestId };
}

export async function joinEventAsParticipant({ eventId, displayName, asGuest = false }) {
    const trimmedName = (displayName || '').trim();

    if (!trimmedName) {
        return {
            data: null,
            error: new Error('Please enter your name before joining.')
        };
    }

    const existingResult = await getExistingParticipant(eventId, { asGuest });
    if (existingResult.error) {
        return { data: null, error: existingResult.error };
    }

    if (existingResult.data) {
        const existing = existingResult.data;

        if (existing.display_name !== trimmedName) {
            const { data: updated, error: updateError } = await supabase
                .from(PARTICIPANTS_TABLE)
                .update({ display_name: trimmedName })
                .eq('id', existing.id)
                .select()
                .single();

            if (updateError) {
                return { data: null, error: updateError };
            }

            return { data: updated, error: null };
        }

        return { data: existing, error: null };
    }

    const payload = {
        event_id: eventId,
        display_name: trimmedName,
        user_id: !asGuest && existingResult.user ? existingResult.user.id : null,
        guest_id: asGuest || !existingResult.user ? existingResult.guestId : null
    };

    const { data, error } = await supabase
        .from(PARTICIPANTS_TABLE)
        .insert(payload)
        .select()
        .single();

    if (error && error.code === '23505') {
        const retry = await getExistingParticipant(eventId, { asGuest });
        return { data: retry.data, error: retry.error };
    }

    return { data, error };
}

export async function getParticipantEventView(eventId) {
    const { data: event, error: eventError } = await supabase
        .from('events')
        .select('*, time_options(*)')
        .eq('id', eventId)
        .single();

    if (eventError || !event) {
        return {
            data: null,
            error: eventError || new Error('Event not found.')
        };
    }

    const user = await getCurrentUser();
    const guestId = await getOrCreateGuestId();

    let participant = null;

    if (user?.id) {
        const { data: authPart } = await supabase
            .from(PARTICIPANTS_TABLE)
            .select('*')
            .eq('event_id', eventId)
            .eq('user_id', user.id)
            .maybeSingle();
        participant = authPart || null;
    }

    if (!participant && guestId) {
        const { data: guestPart } = await supabase
            .from(PARTICIPANTS_TABLE)
            .select('*')
            .eq('event_id', eventId)
            .eq('guest_id', guestId)
            .maybeSingle();
        participant = guestPart || null;
    }

    let availabilityRows = [];
    if (participant?.id) {
        const { data: availData, error: availError } = await supabase
            .from(AVAILABILITY_TABLE)
            .select('*')
            .eq('participant_id', participant.id);

        if (availError) {
            return { data: null, error: availError };
        }
        availabilityRows = availData || [];
    }

    // Normalize boolean is_available for screens that check status or is_available
    const normalizedAvailability = availabilityRows.map(row => ({
        ...row,
        status: row.is_available ? 'available' : 'unavailable'
    }));

    const sortedOptions = [...(event.time_options || [])].sort(
        (a, b) => new Date(a.start_time) - new Date(b.start_time)
    );

    return {
        data: {
            event: {
                ...event,
                time_options: sortedOptions
            },
            participant,
            availabilityRows: normalizedAvailability,
            hasSubmittedAvailability: normalizedAvailability.length > 0
        },
        error: null
    };
}

export async function saveParticipantAvailability(participantId, availabilityByOptionId) {
    if (!participantId) {
        return {
            data: null,
            error: new Error('Participant record not found.')
        };
    }

    const rows = Object.entries(availabilityByOptionId).map(
        ([timeOptionId, selection]) => ({
            participant_id: participantId,
            time_option_id: timeOptionId,
            is_available: selection === true || selection === 'available'
        })
    );

    if (rows.length === 0) {
        return {
            data: null,
            error: new Error('Please choose Available or Unavailable for each time option.')
        };
    }

    const { data, error } = await supabase
        .from(AVAILABILITY_TABLE)
        .upsert(rows, {
            onConflict: 'participant_id,time_option_id'
        })
        .select();

    return { data, error };
}

export async function getJoinedEvents() {
    const user = await getCurrentUser();
    const guestId = await getOrCreateGuestId();

    const filters = [];
    if (user?.id) {
        filters.push(`user_id.eq.${user.id}`);
    }
    if (guestId) {
        filters.push(`guest_id.eq.${guestId}`);
    }

    if (filters.length === 0) {
        return { data: [], error: null };
    }

    const { data: participations, error } = await supabase
        .from(PARTICIPANTS_TABLE)
        .select(`
            id,
            display_name,
            user_id,
            guest_id,
            event:events(*, time_options(*)),
            availability(*)
        `)
        .or(filters.join(','));

    if (error) {
        if (isMissingSchemaObjectError(error)) {
            return { data: [], error: null };
        }
        return { data: [], error };
    }

    const byEventId = new Map();

    for (const row of participations || []) {
        if (!row.event) continue;

        const totalOptions = row.event.time_options?.length || 0;
        const repliedCount = row.availability?.length || 0;
        const hasReplied = totalOptions > 0 && repliedCount >= totalOptions;

        byEventId.set(row.event.id, {
            ...row.event,
            isJoinedEvent: true,
            participantId: row.id,
            participantName: row.display_name,
            hasReplied,
            needsReply: row.event.status === 'open' && !hasReplied
        });
    }

    return {
        data: Array.from(byEventId.values()),
        error: null
    };
}