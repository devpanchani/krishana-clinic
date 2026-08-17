// ─── Google Meet / Calendar Service ──────────────────────────────────────────
// Creates a Google Calendar event with a conferencing (Meet) link using OAuth2.
// Called automatically when an ONLINE appointment is booked.

import { google } from 'googleapis';

// ─── OAuth2 Client ────────────────────────────────────────────────────────────
function getOAuthClient() {
  const client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
  );
  client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
  });
  return client;
}

// ─── Input Type ───────────────────────────────────────────────────────────────
export interface CreateMeetEventInput {
  appointmentId: string;   // used as the conferenceRequestId (must be unique)
  patientName:   string;
  doctorName:    string;
  date:          string;   // YYYY-MM-DD
  startTime:     string;   // HH:MM  (e.g. "10:00")
  endTime:       string;   // HH:MM  (e.g. "10:30")
  patientEmail?: string;   // optional — invited as attendee if present
}

// ─── createMeetEvent ──────────────────────────────────────────────────────────
/**
 * Creates a Google Calendar event with a Meet conferencing link.
 * Returns the Google Meet URL (e.g. https://meet.google.com/xxx-xxxx-xxx).
 *
 * If the Google API call fails (e.g. no internet, bad credentials),
 * the error is logged and `null` is returned so the booking can still succeed.
 */
export async function createMeetEvent(input: CreateMeetEventInput): Promise<string | null> {
  const {
    appointmentId,
    patientName,
    doctorName,
    date,
    startTime,
    endTime,
    patientEmail,
  } = input;

  try {
    const auth   = getOAuthClient();
    const calendar = google.calendar({ version: 'v3', auth });

    // ── Build ISO datetime strings (assume IST = UTC+5:30) ──
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH,   endM  ] = endTime.split(':').map(Number);

    // Construct UTC times from IST (subtract 5h30m = 330 minutes)
    const toUTCIso = (yyyy_mm_dd: string, h: number, m: number) => {
      const d = new Date(`${yyyy_mm_dd}T00:00:00.000Z`);
      // Add IST offset into UTC: time_ist - 5h30m
      const totalMinutesIST = h * 60 + m;
      const totalMinutesUTC = totalMinutesIST - 330;
      d.setUTCMinutes(d.getUTCMinutes() + totalMinutesUTC);
      return d.toISOString();
    };

    const startIso = toUTCIso(date, startH, startM);
    const endIso   = toUTCIso(date, endH,   endM);

    // ── Attendees ──
    const attendees: { email: string }[] = [];
    if (patientEmail) {
      attendees.push({ email: patientEmail });
    }

    // ── Calendar event payload ──
    const event = {
      summary: `Ayurvedic Consultation — ${patientName} with ${doctorName}`,
      description: [
        `Online Ayurvedic consultation at Krishna Ayurved & Panchkarma Centre.`,
        ``,
        `Patient: ${patientName}`,
        `Doctor:  ${doctorName}`,
        `Date:    ${date}`,
        `Time:    ${startTime} – ${endTime} IST`,
        ``,
        `Appointment ID: ${appointmentId}`,
        ``,
        `Please join the Google Meet at the scheduled time.`,
        `Questions? WhatsApp: +91 98983 44040`,
      ].join('\n'),
      start: {
        dateTime: startIso,
        timeZone: 'Asia/Kolkata',
      },
      end: {
        dateTime: endIso,
        timeZone: 'Asia/Kolkata',
      },
      attendees,
      conferenceData: {
        createRequest: {
          // requestId must be unique per event creation request
          requestId: `krishna-ayurved-${appointmentId}`,
          conferenceSolutionKey: { type: 'hangoutsMeet' },
        },
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email',  minutes: 60 },
          { method: 'popup',  minutes: 15 },
        ],
      },
    };

    const response = await calendar.events.insert({
      calendarId: process.env.GOOGLE_CALENDAR_ID || 'primary',
      requestBody: event,
      conferenceDataVersion: 1,   // required to generate a Meet link
      sendUpdates: attendees.length > 0 ? 'all' : 'none',
    });

    const meetLink = response.data.hangoutLink ?? null;

    if (meetLink) {
      console.log(`✅ Google Meet created: ${meetLink} (appointment: ${appointmentId})`);
    } else {
      console.warn(`⚠️  Meet link not returned by Google for appointment ${appointmentId}`);
    }

    return meetLink;
  } catch (err: unknown) {
    // Non-fatal: log and return null so the booking still completes
    const message = err instanceof Error ? err.message : String(err);
    console.error(`❌ createMeetEvent failed for appointment ${appointmentId}: ${message}`);
    return null;
  }
}
