<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { statusOptions } from '../data/options';
import { getAverageRating, getStatusLabel } from '../utils/skillMetrics';

const props = defineProps({
  currentUser: {
    type: String,
    default: '',
  },
  activeTab: {
    type: String,
    default: 'open',
  },
  savedScrollTop: {
    type: Number,
    default: 0,
  },
  openSkills: {
    type: Array,
    required: true,
  },
  matchedSkills: {
    type: Array,
    required: true,
  },
  completedSkills: {
    type: Array,
    required: true,
  },
  stats: {
    type: Object,
    required: true,
  },
  selectedId: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['update:active-tab', 'update:scroll-top', 'enter-detail', 'set-user']);

const scrollContainer = ref(null);
const userNameInput = ref('');

const tabs = [
  { key: 'open', label: '开放中' },
  { key: 'matched', label: '已匹配' },
  { key: 'completed', label: '已完成' },
];

const currentList = computed(() => {
  switch (props.activeTab) {
    case 'matched':
      return props.matchedSkills;
    case 'completed':
      return props.completedSkills;
    default:
      return props.openSkills;
  }
});

function getLatestReview(skill) {
  if (!skill.reviews || !skill.reviews.length) return null;
  return skill.reviews[0];
}

function handleTabChange(tabKey) {
  emit('update:active-tab', tabKey);
}

function handleScroll() {
  if (scrollContainer.value) {
    emit('update:scroll-top', scrollContainer.value.scrollTop);
  }
}

function restoreScroll() {
  nextTick(() => {
    if (scrollContainer.value && props.savedScrollTop) {
      scrollContainer.value.scrollTop = props.savedScrollTop;
    }
  });
}

function submitUserName() {
  const name = userNameInput.value.trim();
  if (name) {
    emit('set-user', name);
    userNameInput.value = '';
  }
}

onMounted(() => {
  restoreScroll();
});

watch(() => props.activeTab, () => {
  restoreScroll();
});
</script>

<template>
  <section class="panel my-skills-panel">
    <div class="section-heading">
      <p class="eyebrow">个人中心</p>
      <h2>我的技能</h2>
    </div>

    <div v-if="!currentUser" class="user-setup">
      <p class="muted">请先设置你的身份，以便查看自己发布的技能。</p>
      <div class="user-setup-form">
        <input v-model.trim="userNameInput" maxlength="18" placeholder="输入你的名字" @keyup.enter="submitUserName" />
        <button class="primary-button" type="button" @click="submitUserName">确认身份</button>
      </div>
    </div>

    <template v-else>
      <div class="my-skills-header">
        <div class="user-info">
          <span class="user-avatar">{{ currentUser.charAt(0) }}</span>
          <div>
            <strong>{{ currentUser }}</strong>
            <button class="link-button" type="button" @click="$emit('set-user', '')">切换身份</button>
          </div>
        </div>
        <div class="my-skills-stats">
          <span><strong>{{ stats.total }}</strong> 总数</span>
          <span><strong>{{ stats.open }}</strong> 开放中</span>
          <span><strong>{{ stats.matched }}</strong> 已匹配</span>
          <span><strong>{{ stats.completed }}</strong> 已完成</span>
        </div>
      </div>

      <div class="tabs-row" role="tablist">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          class="tab-button"
          :class="{ active: activeTab === tab.key }"
          type="button"
          role="tab"
          :aria-selected="activeTab === tab.key"
          @click="handleTabChange(tab.key)"
        >
          {{ tab.label }}
          <span class="tab-count">{{
            tab.key === 'open' ? stats.open : tab.key === 'matched' ? stats.matched : stats.completed
          }}</span>
        </button>
      </div>

      <div ref="scrollContainer" class="my-skills-list" @scroll="handleScroll">
        <div v-if="!currentList.length" class="empty-state">
          当前状态下没有技能。
        </div>

        <button
          v-for="skill in currentList"
          :key="skill.id"
          class="my-skill-card"
          :class="{ active: skill.id === selectedId }"
          type="button"
          @click="$emit('enter-detail', skill.id)"
        >
          <div class="my-skill-card-top">
            <span class="pill">{{ skill.category }}</span>
            <span class="status-chip" :class="skill.status">
              {{ getStatusLabel(skill.status, statusOptions) }}
            </span>
          </div>
          <h3>{{ skill.title }}</h3>
          <p class="my-skill-desc">{{ skill.description }}</p>

          <div class="my-skill-meta">
            <span class="meta-item">
              <strong>{{ skill.completedCount }}</strong>
              <span>完成次数</span>
            </span>
            <span class="meta-item">
              <strong>{{ getAverageRating(skill.reviews) || '暂无' }}</strong>
              <span>平均评分</span>
            </span>
          </div>

          <div v-if="getLatestReview(skill)" class="latest-review">
            <p class="review-label">最近评价</p>
            <div class="review-content">
              <span class="review-rating">{{
                '★'.repeat(getLatestReview(skill).rating)
              }}{{ '☆'.repeat(5 - getLatestReview(skill).rating) }}</span>
              <span class="review-author">{{ getLatestReview(skill).author }}</span>
            </div>
            <p class="review-text">"{{ getLatestReview(skill).text }}"</p>
          </div>
          <div v-else class="no-review">
            <span>暂无评价</span>
          </div>
        </button>
      </div>
    </template>
  </section>
</template>
