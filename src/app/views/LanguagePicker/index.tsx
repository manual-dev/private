import { Form } from '#ui'
import { setLanguage } from './api.ts'
import m from './messages.ts'

export default ({ locale, locales }) => {
  if (locales.length < 2) {
    return null
  }

  return (
    <Form action={setLanguage}>
      <label>
        {m.language}
        <select name='locale'>
          {locales.map((option) => (
            <option
              value={option}
              selected={option === locale}
            >
              {option}
            </option>
          ))}
        </select>
      </label>
      <button type='submit'>{m.use}</button>
    </Form>
  )
}
