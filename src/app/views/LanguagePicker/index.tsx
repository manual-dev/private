import { setLanguage } from './api.ts'
import m from './messages'

export default ({ locale, locales }) => {
  if (locales.length < 2) {
    return null
  }

  return (
    <form action={setLanguage}>
      <label>
        {m.language()}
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
      <button type='submit'>{m.use()}</button>
    </form>
  )
}
