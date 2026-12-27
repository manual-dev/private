import {
  handleClick as handleEventsClick,
  selectCity as selectEventsCity
} from '../browser.ts'

export function handleClick(ev: Event): void {
  handleEventsClick(ev)
}

export function selectCity(ev: Event): void {
  selectEventsCity(ev)
}
