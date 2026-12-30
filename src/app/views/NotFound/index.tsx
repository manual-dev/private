import { getContext } from '#context'
import { Button, GateScreen } from '#sense'
import Shell from '../Shell/index.tsx'

export const route = '/*'

export default () => {
  getContext().statusCode = 404

  return (
    <Shell>
      <GateScreen
        icon='compass'
        eyebrow='404'
        title='Page not found'
        description='There is no page at this address.'
        actions={
          <Button
            primary
            href='/'
          >
            Return home
          </Button>
        }
      />
    </Shell>
  )
}
