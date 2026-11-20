<script setup lang="ts">
// The survey's dot plot: each level's mean interest in each talk, in the four
// colours of the pie (an ordered ramp), with no outline.
import { INTEREST_TICKS, LEVELS, TALKS } from '../comparison.ts'

const MAX = INTEREST_TICKS.length - 1
const percent = (value: number) => `${String((value / MAX) * 100)}%`
const colour = (index: number) => `var(--palette-sequential-${String(index + 1)})`
</script>

<template>
  <div class="dots-sample">
    <h1 class="headline">Three of four levels want the same talks.</h1>
    <div class="key">
      <span v-for="(level, index) in LEVELS" :key="level.name" class="key-item">
        <span class="dot" :style="{ background: colour(index) }" /> {{ level.name }}
      </span>
    </div>
    <div class="plot">
      <template v-for="talk in TALKS" :key="talk.name">
        <div class="talk">{{ talk.name }}</div>
        <div class="track">
          <span
            v-for="(value, index) in talk.interest"
            :key="index"
            class="dot"
            :style="{ left: percent(value), background: colour(index) }"
          />
        </div>
      </template>
      <div />
      <div class="scale">
        <span v-for="tick in INTEREST_TICKS" :key="tick">{{ tick }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.key {
  display: flex;
  flex-wrap: wrap;
  column-gap: 24px;
  margin-top: 18px;
  font-size: 16px;
}
.key-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.key .dot {
  position: relative;
}
.plot {
  display: grid;
  grid-template-columns: 190px 1fr;
  row-gap: 16px;
  align-items: center;
  margin-top: 24px;
  margin-right: 48px;
}
.talk {
  font-size: 18px;
}
.track {
  position: relative;
  height: 16px;
  border-bottom: 1px solid var(--palette-muted);
}
.track .dot {
  position: absolute;
  top: 50%;
  margin: -6px 0 0 -6px;
}
.dot {
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: 50%;
}
.scale {
  display: flex;
  justify-content: space-between;
  font-size: 15px;
}
</style>
