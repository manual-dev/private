import { publish } from '#context'
import { deleteMedia, saveMedia } from '../../media.ts'

export async function uploadImage({
  data
}: {
  data: Record<string, FormDataEntryValue | FormDataEntryValue[]>
}) {
  const raw = Array.isArray(data.file) ? data.file : [data.file]
  const files = raw.filter(
    (entry): entry is File => entry instanceof File && entry.size > 0
  )

  if (!files.length) {
    return
  }

  await Promise.all(files.map((file) => saveMedia(file)))
  publish('media')
}

export async function removeImage({
  data
}: {
  data: Record<string, FormDataEntryValue | FormDataEntryValue[]>
}) {
  const id = Number(data.id)

  if (!Number.isInteger(id) || id <= 0) {
    return
  }

  await deleteMedia(id)
  publish('media')
}
