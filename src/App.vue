<script setup>
import Leaderboard from './components/Leaderboard.vue';
import MarketHeader from './components/MarketHeader.vue';
import MySkills from './components/MySkills.vue';
import SkillDetail from './components/SkillDetail.vue';
import SkillFilters from './components/SkillFilters.vue';
import SkillForm from './components/SkillForm.vue';
import SkillList from './components/SkillList.vue';
import { useSkillMarket } from './composables/useSkillMarket';

const {
  filters,
  filteredSkills,
  marketStats,
  rankings,
  selectedSkill,
  selectedSkillId,
  currentUser,
  currentView,
  mySkillsTab,
  mySkillsScrollTop,
  mySkillsDetailMode,
  myOpenSkills,
  myMatchedSkills,
  myCompletedSkills,
  mySkillsStats,
  addReview,
  createSkill,
  resetFilters,
  resetSkills,
  selectSkill,
  updateStatus,
  setCurrentView,
  setMySkillsTab,
  setMySkillsScrollTop,
  setCurrentUser,
  enterMySkillsDetail,
  exitMySkillsDetail,
} = useSkillMarket();
</script>

<template>
  <main class="app-shell">
    <MarketHeader :stats="marketStats" @reset-data="resetSkills">
      <div class="view-switcher">
        <button
          class="view-tab"
          :class="{ active: currentView === 'market' }"
          type="button"
          @click="setCurrentView('market')"
        >
          技能集市
        </button>
        <button
          class="view-tab"
          :class="{ active: currentView === 'my-skills' }"
          type="button"
          @click="setCurrentView('my-skills')"
        >
          我的技能
        </button>
      </div>
    </MarketHeader>

    <section class="workspace">
      <aside class="sidebar">
        <SkillForm
          :current-user="currentUser"
          @submit-skill="createSkill"
          @update-user="setCurrentUser"
        />
        <Leaderboard :rankings="rankings" />
      </aside>

      <section class="market-column">
        <template v-if="currentView === 'market'">
          <SkillFilters v-model:filters="filters" @reset="resetFilters" />
          <div class="content-grid">
            <SkillList
              :skills="filteredSkills"
              :selected-id="selectedSkillId"
              @select-skill="selectSkill"
            />
            <SkillDetail
              :skill="selectedSkill"
              @update-status="updateStatus"
              @add-review="addReview"
            />
          </div>
        </template>

        <template v-else>
          <div class="content-grid" :class="{ 'detail-only': mySkillsDetailMode }">
            <MySkills
              v-if="!mySkillsDetailMode"
              :current-user="currentUser"
              :active-tab="mySkillsTab"
              :saved-scroll-top="mySkillsScrollTop"
              :open-skills="myOpenSkills"
              :matched-skills="myMatchedSkills"
              :completed-skills="myCompletedSkills"
              :stats="mySkillsStats"
              :selected-id="selectedSkillId"
              @update:active-tab="setMySkillsTab"
              @update:scroll-top="setMySkillsScrollTop"
              @enter-detail="enterMySkillsDetail"
              @set-user="setCurrentUser"
            />
            <SkillDetail
              :skill="selectedSkill"
              :show-back="mySkillsDetailMode"
              @update-status="updateStatus"
              @add-review="addReview"
              @go-back="exitMySkillsDetail"
            />
          </div>
        </template>
      </section>
    </section>
  </main>
</template>
