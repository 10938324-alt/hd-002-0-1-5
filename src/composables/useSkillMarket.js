import { computed, ref, watch } from 'vue';
import {
  resetSkills as resetStoredSkills,
  loadSkills,
  saveSkills,
  loadCurrentUser,
  saveCurrentUser,
  loadViewState,
  saveViewState,
} from '../services/storageService';
import { getRankingScore } from '../utils/skillMetrics';

const emptyFilters = {
  category: '全部',
  area: '全部',
};

const savedViewState = loadViewState();

export function useSkillMarket() {
  const skills = ref(loadSkills());
  const selectedSkillId = ref(skills.value[0]?.id || '');
  const filters = ref({ ...emptyFilters });
  const currentUser = ref(loadCurrentUser());
  const currentView = ref(savedViewState?.currentView || 'market');
  const mySkillsTab = ref(savedViewState?.mySkillsTab || 'open');
  const mySkillsScrollTop = ref(savedViewState?.mySkillsScrollTop || 0);
  const previousSkillId = ref('');

  watch(
    skills,
    (nextSkills) => {
      saveSkills(nextSkills);
      if (nextSkills.length && !nextSkills.some((skill) => skill.id === selectedSkillId.value)) {
        selectedSkillId.value = nextSkills[0].id;
      }
    },
    { deep: true }
  );

  watch(currentUser, (nextUser) => {
    saveCurrentUser(nextUser);
  });

  watch([currentView, mySkillsTab, mySkillsScrollTop], () => {
    saveViewState({
      currentView: currentView.value,
      mySkillsTab: mySkillsTab.value,
      mySkillsScrollTop: mySkillsScrollTop.value,
    });
  });

  const filteredSkills = computed(() => {
    return skills.value.filter((skill) => {
      const matchesCategory = filters.value.category === '全部' || skill.category === filters.value.category;
      const matchesArea = filters.value.area === '全部' || skill.area === filters.value.area;
      return matchesCategory && matchesArea;
    });
  });

  const mySkills = computed(() => {
    if (!currentUser.value) return [];
    return skills.value.filter((skill) => skill.ownerName === currentUser.value);
  });

  const myOpenSkills = computed(() => mySkills.value.filter((skill) => skill.status === 'open'));
  const myMatchedSkills = computed(() => mySkills.value.filter((skill) => skill.status === 'matched'));
  const myCompletedSkills = computed(() => mySkills.value.filter((skill) => skill.status === 'completed'));

  const mySkillsStats = computed(() => ({
    total: mySkills.value.length,
    open: myOpenSkills.value.length,
    matched: myMatchedSkills.value.length,
    completed: myCompletedSkills.value.length,
  }));

  const selectedSkill = computed(() => {
    return skills.value.find((skill) => skill.id === selectedSkillId.value) || filteredSkills.value[0] || null;
  });

  const rankings = computed(() => {
    return [...skills.value].sort((first, second) => getRankingScore(second) - getRankingScore(first));
  });

  const marketStats = computed(() => {
    const completed = skills.value.reduce((sum, skill) => sum + skill.completedCount, 0);
    const open = skills.value.filter((skill) => skill.status === 'open').length;
    const reviews = skills.value.reduce((sum, skill) => sum + skill.reviews.length, 0);
    return { total: skills.value.length, completed, open, reviews };
  });

  function selectSkill(skillId) {
    previousSkillId.value = selectedSkillId.value;
    selectedSkillId.value = skillId;
  }

  function goBackFromDetail() {
    if (previousSkillId.value) {
      selectedSkillId.value = previousSkillId.value;
      previousSkillId.value = '';
    }
  }

  function setCurrentView(view) {
    currentView.value = view;
  }

  function setMySkillsTab(tab) {
    mySkillsTab.value = tab;
    mySkillsScrollTop.value = 0;
  }

  function setMySkillsScrollTop(scrollTop) {
    mySkillsScrollTop.value = scrollTop;
  }

  function setCurrentUser(name) {
    currentUser.value = name;
  }

  function createSkill(payload) {
    const skill = {
      ...payload,
      id: `skill-${Date.now()}`,
      status: 'open',
      completedCount: 0,
      reviews: [],
      createdAt: new Date().toISOString(),
    };

    skills.value = [skill, ...skills.value];
    selectedSkillId.value = skill.id;
    if (!currentUser.value && payload.ownerName) {
      currentUser.value = payload.ownerName;
    }
  }

  function updateStatus(skillId, status) {
    skills.value = skills.value.map((skill) => {
      if (skill.id !== skillId) return skill;
      const completedIncrement = status === 'completed' && skill.status !== 'completed' ? 1 : 0;
      return { ...skill, status, completedCount: skill.completedCount + completedIncrement };
    });
  }

  function addReview(skillId, review) {
    skills.value = skills.value.map((skill) => {
      if (skill.id !== skillId) return skill;
      return {
        ...skill,
        reviews: [
          {
            ...review,
            id: `review-${Date.now()}`,
            createdAt: new Date().toISOString().slice(0, 10),
          },
          ...skill.reviews,
        ],
      };
    });
  }

  function resetFilters() {
    filters.value = { ...emptyFilters };
  }

  function resetSkills() {
    skills.value = resetStoredSkills();
    selectedSkillId.value = skills.value[0]?.id || '';
    resetFilters();
  }

  return {
    filters,
    filteredSkills,
    marketStats,
    rankings,
    selectedSkill,
    selectedSkillId,
    skills,
    currentUser,
    currentView,
    mySkillsTab,
    mySkillsScrollTop,
    mySkills,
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
    goBackFromDetail,
  };
}
