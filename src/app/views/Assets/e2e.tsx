import { pageUrl } from '../../../framework/e2e.ts'

import { expect, test } from 'bun:test'
import { get } from 'node:http'


function getEarlyHints(): Promise<string | string[] | undefined> {
  return new Promise((resolve, reject) => {
    let links: string | string[] | undefined

    const request = get(pageUrl('/assets'), (response) => {
      response.resume()
      response.on('end', () => resolve(links))
    })

    request.on('information', (response) => {
      if (response.statusCode === 103) {
        links = response.headers.link
      }
    })

    request.on('error', reject)
  })
}

test.todo('early hints preload the view image assets', async () => {
  const links = await getEarlyHints()

  expect(String(links)).toContain('as=image')
})
