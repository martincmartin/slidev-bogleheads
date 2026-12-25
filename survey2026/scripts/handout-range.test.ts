import assert from 'node:assert/strict'
import { test } from 'node:test'
import { handoutRange } from './handout-range.ts'

test('the handout has each slide except those marked handout: false', () => {
  const slides = [{ frontmatter: {} }, { frontmatter: { handout: false } }, { frontmatter: { handout: true } }]
  assert.equal(handoutRange(slides), '1,3')
})

test('a handout with no slide is an error, because Slidev reads an empty range as all slides', () => {
  assert.throws(() => handoutRange([{ frontmatter: { handout: false } }]), /No slide/)
})
