import { supabase } from '../config/supabase';

// here we get events for logged in user
export async function getMyEvents() {

    const { data, error } = await supabase.auth.getUser();

    // if user not found
    if (error || !data.user) {
        return {
            data: [],
            error: error || new Error('User not found')
        };
    }

    // get events from database with user id
    return await supabase
        .from('events')
        .select('*')
        .eq('organizer_id', data.user.id)
        .order('created_at', { ascending: false });
}

// get event details by id
export async function getEvent(eventId) {

    // also get times for this event
    return await supabase
        .from('events')
        .select('*, time_options(*)')
        .eq('id', eventId)
        .single();
}

// make random code with 6 characters
function generateEventCode() {

    const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    let code = '';

    // pick random character 6 times
    for (let i = 0; i < 6; i++) {

        const index = Math.floor(
            Math.random() * characters.length
        );

        code += characters[index];
    }

    return code;
}

// here we create new event
export async function createEvent(details, options) {

    // first get current user
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
        return {
            data: null,
            error: error || new Error('User not found')
        };
    }

    let result;

    // try again if same code already in database
    for (let i = 0; i < 3; i++) {

        result = await supabase
            .from('events')
            .insert({
                organizer_id: data.user.id,
                title: details.title,
                location: details.location,
                description: details.description,
                duration_minutes: details.duration,
                respond_by: details.respondBy,
                event_code: generateEventCode(),
                status: 'open'
            })
            .select()
            .single();

        if (!result.error || result.error.code !== '23505') {
            break;
        }
    }

    // if event not saved return error
    if (result.error) {
        return result;
    }

    const event = result.data;

    // put event id for each time option
    const timeOptions = options.map(option => ({
        event_id: event.id,
        start_time: option.start,
        end_time: option.end
    }));

    // save times in other table
    const timeResult = await supabase
        .from('time_options')
        .insert(timeOptions);

    if (timeResult.error) {

        // remove event if times not saved
        const cleanup = await supabase
            .from('events')
            .delete()
            .eq('id', event.id);

        if (cleanup.error) {
            return {
                data: null,
                error: new Error('Could not remove incomplete event')
            };
        }

        return {
            data: null,
            error: timeResult.error
        };
    }

    // send created event back to screen
    return {
        data: event,
        error: null
    };
}