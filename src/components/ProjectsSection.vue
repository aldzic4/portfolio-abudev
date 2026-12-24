<template>
  <div id="projects" class="bg-white dark:bg-gray-900 mb-12">
    <div class="container pt-8">
      <div v-reveal class="text-center pb-2">
        <h2 class="font-medium text-5xl text-center italiana">{{ $t('projects') + '.' }}</h2>
      </div>
      <hr v-reveal class="w-1/2 mx-auto" />
      <p v-reveal="150" class="text-center text-gray-600 dark:text-gray-300 text-lg mt-4">
        {{ $t('projectsSubtitle') }}
      </p>

      <!-- Aktivni projekti: velike pločice sa screenshotom u okviru preglednika -->
      <div class="mt-12 px-2">
        <h3 class="uniquefont text-xl text-gray-900 dark:text-white flex items-center gap-2">
          <span class="relative flex w-2.5 h-2.5">
            <span
              class="absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-60 motion-safe:animate-ping"
            ></span>
            <span class="relative inline-flex w-2.5 h-2.5 rounded-full bg-green-600"></span>
          </span>
          {{ $t('projectsLiveTitle') }}
        </h3>

        <div class="mt-5 grid gap-6 md:grid-cols-2">
          <a
            v-for="(project, index) in liveProjects"
            :key="project.name"
            v-reveal="index * 120"
            :href="project.link"
            :target="project.internal ? null : '_blank'"
            :rel="project.internal ? null : 'noopener noreferrer'"
            class="group flex flex-col rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-4 dark:focus-visible:ring-offset-gray-900"
            :aria-label="`${project.name} – ${$t('viewProject')}`"
          >
            <!-- okvir preglednika -->
            <div
              class="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.25)] transition-[transform,box-shadow] duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_48px_-16px_rgba(0,0,0,0.35)]"
            >
              <div
                class="flex items-center gap-2 px-3 h-8 border-b border-gray-200 dark:border-gray-700"
              >
                <span class="flex gap-1.5" aria-hidden="true">
                  <i class="w-2.5 h-2.5 rounded-full bg-gray-300 dark:bg-gray-600"></i>
                  <i class="w-2.5 h-2.5 rounded-full bg-gray-300 dark:bg-gray-600"></i>
                  <i class="w-2.5 h-2.5 rounded-full bg-gray-300 dark:bg-gray-600"></i>
                </span>
                <span
                  class="flex-1 mx-2 h-5 rounded-md bg-white dark:bg-gray-900 text-[11px] leading-5 text-center text-gray-500 dark:text-gray-400 truncate"
                >
                  {{ domain(project.link) }}
                </span>
                <ArrowTopRightOnSquareIcon
                  class="w-3.5 h-3.5 text-gray-400 group-hover:text-green-700 dark:group-hover:text-green-500 transition-colors"
                />
              </div>
              <div class="aspect-[16/10] overflow-hidden bg-white">
                <img
                  :src="project.mainImage"
                  :alt="project.name + ' screenshot'"
                  loading="lazy"
                  decoding="async"
                  class="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </div>
            </div>

            <div class="pt-5 px-1">
              <h4 class="uniquefont text-2xl font-bold my-0 text-gray-900 dark:text-white">
                {{ project.name }}
              </h4>
              <p class="text-gray-600 dark:text-gray-300 mt-2 mb-4 leading-relaxed">
                {{ project.description }}
              </p>
              <p class="my-0 text-sm text-gray-500 dark:text-gray-400">
                {{ project.tech.join(', ') }}
              </p>
            </div>
          </a>
        </div>
      </div>

      <!-- U izradi i interni: kompaktna lista -->
      <div class="mt-16 px-2">
        <h3 class="uniquefont text-xl text-gray-900 dark:text-white">
          {{ $t('projectsOtherTitle') }}
        </h3>

        <ul
          class="mt-4 divide-y divide-gray-200 dark:divide-gray-800 border-y border-gray-200 dark:border-gray-800"
        >
          <li
            v-for="(project, index) in otherProjects"
            :key="project.name"
            v-reveal="index * 80"
            class="grid grid-cols-[96px_1fr] sm:grid-cols-[168px_1fr] md:grid-cols-[200px_1fr_auto] gap-x-5 md:gap-x-8 gap-y-2 py-6 items-start"
          >
            <div
              class="row-span-2 md:row-span-1 aspect-[16/10] rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800"
            >
              <img
                :src="project.mainImage"
                :alt="project.name + ' screenshot'"
                loading="lazy"
                decoding="async"
                class="w-full h-full object-cover"
                :class="project.mainImagePosition"
              />
            </div>

            <div class="min-w-0">
              <h4 class="uniquefont text-xl font-bold my-0 text-gray-900 dark:text-white">
                {{ project.name }}
              </h4>
              <p class="text-gray-600 dark:text-gray-300 mt-1.5 mb-2 leading-relaxed max-w-2xl">
                {{ project.description }}
              </p>
              <p class="my-0 text-sm text-gray-500 dark:text-gray-400">
                {{ project.tech.join(', ') }}
              </p>
            </div>

            <div
              class="col-start-2 md:col-start-3 flex items-center gap-2 text-sm font-medium whitespace-nowrap"
              :class="statusStyles[project.status].text"
            >
              <component :is="statusStyles[project.status].icon" class="w-4 h-4" />
              {{ $t(statusStyles[project.status].label) }}
            </div>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  ArrowTopRightOnSquareIcon,
  LockClosedIcon,
  WrenchScrewdriverIcon,
} from '@heroicons/vue/24/outline'

import umziLanding from '../assets/images/projects/umzi-1.webp'
import loptyLanding from '../assets/images/projects/lopty-landing.webp'
import caarplansLogin from '../assets/images/projects/caarplans-login.webp'
import shiftplaneroSchedule from '../assets/images/projects/shift-planero-3.webp'
import nabavkoLanding from '../assets/images/projects/nabavko2.webp'
import kaderfinderLanding from '../assets/images/projects/kaderfinder-landing.webp'
import vaktijaChrome from '../assets/images/projects/vaktija-chrome.webp'

const { t } = useI18n()

const statusStyles = {
  internal: {
    label: 'statusInternal',
    icon: LockClosedIcon,
    text: 'text-amber-700 dark:text-amber-400',
  },
  soon: {
    label: 'statusSoon',
    icon: WrenchScrewdriverIcon,
    text: 'text-indigo-700 dark:text-indigo-400',
  },
}

const domain = (url) => url.replace(/^https?:\/\//, '').replace(/\/$/, '')

const liveProjects = computed(() => [
  {
    name: 'Vaktija',
    mainImage: vaktijaChrome,
    description: t('vaktijaDescription'),
    tech: ['Chrome Extension', 'Vue.js', 'Laravel', 'Docker'],
    link: 'https://abudev.app/vaktija',
    internal: true,
  },
  {
    name: 'Kaderfinder',
    mainImage: kaderfinderLanding,
    description: t('kaderfinderDescription'),
    tech: ['Laravel', 'Vue.js', 'Tailwind CSS'],
    link: 'https://kaderfinder.at',
  },
  {
    name: 'Umzi',
    mainImage: umziLanding,
    description: t('umziDescription'),
    tech: ['Laravel', 'Filament', 'Nuxt', 'Vue.js', 'Tailwind CSS', 'MySQL'],
    link: 'https://umzi.at',
  },
  {
    name: 'Lopty',
    mainImage: loptyLanding,
    description: t('loptyDescription'),
    tech: ['Laravel', 'Inertia.js', 'Vue.js', 'Tailwind CSS', 'MySQL'],
    link: 'https://lopty.app',
  },
])

const otherProjects = computed(() => [
  {
    name: 'CaarPlans',
    status: 'internal',
    mainImage: caarplansLogin,
    mainImagePosition: 'object-right',
    description: t('caarplansDescription'),
    tech: ['Laravel', 'Inertia.js', 'Vue.js', 'Tailwind CSS', 'MySQL'],
  },
  {
    name: 'ShiftPlanero',
    status: 'soon',
    mainImage: shiftplaneroSchedule,
    mainImagePosition: 'object-top',
    description: t('shiftplaneroDescription'),
    tech: ['Laravel', 'Inertia.js', 'Vue.js', 'Tailwind CSS', 'MySQL'],
  },
  {
    name: 'Nabavko',
    status: 'soon',
    mainImage: nabavkoLanding,
    mainImagePosition: 'object-top',
    description: t('nabavkoDescription'),
    tech: ['Laravel', 'Inertia.js', 'Vue.js', 'Tailwind CSS', 'MySQL'],
  },
])
</script>
