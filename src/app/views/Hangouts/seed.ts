import { executeSurql } from '#database'

export async function seed(): Promise<void> {
  const query = `
    UPSERT hangout_room:tape_lounge CONTENT {
      host: user:devon,
      name: 'Tape Lounge',
      topic: 'Warm synth drones and quiet co-working',
      live: true,
      stream_url: '',
      created_at: time::unix(time::now()) - 86400
    };
    RELATE user:devon->hosted->hangout_room:tape_lounge;
    RELATE user:devon->joined_room->hangout_room:tape_lounge;
    RELATE user:elena->joined_room->hangout_room:tape_lounge;
    RELATE user:marcus->subscribes->hangout_room:tape_lounge;
  `
  const [, err] = await executeSurql(query, { asRoot: true })
  if (err) {
    throw new Error(`Hangouts seed failed: ${err.message}`)
  }
}
