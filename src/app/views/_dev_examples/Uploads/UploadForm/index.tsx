import { Form } from '#ui'
import { uploadFile } from '../api.ts'
import * as browser from '../browser.ts'
import * as css from '../style.css'

export function UploadForm() {
  return (
    <Form
      action={uploadFile}
      enctype='multipart/form-data'
      class={css.form}
    >
      <label class={css.dropzone}>
        <input
          type='file'
          name='file'
          multiple
          required
          onchange={browser.updateFileLabel}
        />
        <span>Choose files to upload</span>
      </label>
      <button type='submit'>upload file</button>
    </Form>
  )
}
