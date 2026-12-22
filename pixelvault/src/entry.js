import './vault.js'
import { $ } from './items.js'

function openGallery() {
  document.body.classList.add('inside', 'static-view')
  $('section').inert = false
  $('#home').onclick = () => scrollTo(0, 0)
}

function enter() {
  scrollTo({
    top: innerHeight * 1.54,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'instant'
      : 'smooth',
  })
}
$('#enter').onclick = $('#open').onclick = $('#scroll').onclick = enter
import('./three-main.js').catch(openGallery)
