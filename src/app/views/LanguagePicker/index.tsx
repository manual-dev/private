import { t } from '#i18n'
import { setLanguage } from './api.ts'
import copy from './copy.ts'

export default ({ locale, locales }) => {
  if (locales.length < 2) {
    return null
  }

  return (
    <form action={setLanguage}>
      <label>
        {t(copy.language)}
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
      <button type='submit'>{t(copy.use)}</button>
    </form>
  )
}
