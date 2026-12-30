import { executeSurql } from '#database'

export async function seed(): Promise<void> {
  const query = `
    UPSERT event:listening_night CONTENT {
      host: user:devon,
      title: 'Sunday Ambient Listening Session',
      description: 'Bring a favorite field recording or tape loop and listen together in the main hangout room.',
      location: 'Main Hangout Room',
      city: 'Austin',
      starts_at: time::unix(time::now()) + 86400 * 3,
      ends_at: time::unix(time::now()) + 86400 * 3 + 7200,
      kind: 'online'
    };
    RELATE user:devon->hosted->event:listening_night;
    RELATE user:devon->attends->event:listening_night SET status = 'host';
    RELATE user:elena->attends->event:listening_night SET status = 'going';
    RELATE user:marcus->attends->event:listening_night SET status = 'going';
    RELATE user:sara->attends->event:listening_night SET status = 'interested';
    RELATE event:listening_night->tagged->tag:audio;
    RELATE event:listening_night->tagged->tag:community;
  `
  const [, err] = await executeSurql(query, { asRoot: true })
  if (err) {
    throw new Error(`Events seed failed: ${err.message}`)
  }
}
