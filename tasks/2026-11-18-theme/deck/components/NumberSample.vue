<script setup lang="ts">
import { levelPercent, respondentCount, topLevel } from '../comparison.ts'
</script>

<template>
  <div class="number-sample">
    <h1 class="headline">Most want more than the basics.</h1>
    <div class="hero"><span class="mark">{{ levelPercent(topLevel()) }}%</span></div>
    <p class="line">want talks that are mostly intermediate or deeper.</p>
    <p class="note">{{ respondentCount() }} members answered.</p>
  </div>
</template>

<style scoped>
.hero {
  margin-top: 40px;
  font-family: var(--font-head);
  font-weight: var(--head-weight);
  font-size: 160px;
  line-height: 1;
}
.line {
  margin-top: 16px;
  font-size: 28px;
}
.note {
  margin-top: 24px;
  font-size: 18px;
}
</style>
