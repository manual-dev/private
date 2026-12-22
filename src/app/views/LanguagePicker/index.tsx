import { m } from '#messages'
import { setLanguage } from './api.ts'

export default ({ locale, locales }) => {
  if (locales.length < 2) {
    return null
  }

  return (
    <form action={setLanguage}>
      <label>
        {m.languagePicker_language()}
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
      <button type='submit'>{m.languagePicker_use()}</button>
    </form>
  )
}
