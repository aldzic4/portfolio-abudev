<template>
  <div id="services" class="bg-[#f8f9fa] dark:bg-gray-900">
    <div class="container pt-8 pb-16">
      <div v-reveal class="text-center pb-2">
        <h2 class="font-medium text-5xl text-center italiana">{{ $t('services') + '.' }}</h2>
      </div>
      <hr v-reveal class="w-1/2 mx-auto" />
      <p v-reveal="150" class="text-center text-gray-600 dark:text-gray-300 text-lg mt-4">
        {{ $t('servicesSubtitle') }}
      </p>

      <!-- Sve usluge vidljive odjednom; mreža s linijama umjesto kartica -->
      <div
        class="mt-12 mx-2 grid sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-gray-200 dark:border-gray-800"
      >
        <section
          v-for="(service, index) in servicesData"
          :key="service.key"
          v-reveal="(index % 3) * 100"
          class="group relative flex flex-col p-6 sm:p-8 border-r border-b border-gray-200 dark:border-gray-800 bg-white/0 hover:bg-white dark:hover:bg-gray-800/40 transition-colors duration-300"
        >
          <span
            class="absolute left-0 top-0 h-0.5 w-0 bg-green-700 dark:bg-green-500 transition-[width] duration-500 group-hover:w-full"
            aria-hidden="true"
          ></span>

          <component
            :is="service.icon"
            class="w-7 h-7 text-green-700 dark:text-green-500"
            aria-hidden="true"
          />
          <h3 class="uniquefont text-2xl font-bold text-gray-900 dark:text-white mt-5 mb-2">
            {{ service.title }}
          </h3>
          <p class="text-gray-600 dark:text-gray-300 leading-relaxed mt-0 mb-5">
            {{ service.description }}
          </p>

          <ul class="space-y-1.5 text-sm text-gray-700 dark:text-gray-300 mb-6">
            <li v-for="item in service.checklist" :key="item" class="flex gap-2.5">
              <CheckIcon class="w-4 h-4 mt-0.5 shrink-0 text-green-700 dark:text-green-500" />
              {{ item }}
            </li>
          </ul>

          <p
            v-if="service.examples"
            class="mt-auto mb-0 pt-4 border-t border-dashed border-gray-200 dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400"
          >
            {{ $t('servicesExample') }}
            <a
              href="#projects"
              class="text-gray-800 dark:text-gray-200 underline decoration-green-600/50 underline-offset-4 hover:decoration-green-600"
              >{{ service.examples }}</a
            >
          </p>
        </section>
      </div>

      <p v-reveal class="text-center text-gray-600 dark:text-gray-300 mt-10 mb-0">
        {{ $t('servicesCta') }}
        <a
          href="#contact"
          class="font-medium text-green-700 dark:text-green-500 underline underline-offset-4"
          >{{ $t('servicesCtaLink') }}</a
        >
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  PaintBrushIcon,
  CodeBracketSquareIcon,
  CpuChipIcon,
  DevicePhoneMobileIcon,
  ServerStackIcon,
  MagnifyingGlassIcon,
  CheckIcon,
} from '@heroicons/vue/24/outline'

const { locale } = useI18n()

// Zajedničko za sve jezike: ikona i primjeri iz projekata
const meta = {
  webapps: { icon: CpuChipIcon, examples: 'Kaderfinder, Umzi, Lopty' },
  websites: { icon: CodeBracketSquareIcon, examples: 'abudev.app, Nabavko' },
  mobile: { icon: DevicePhoneMobileIcon, examples: null },
  design: { icon: PaintBrushIcon, examples: 'ShiftPlanero, Nabavko' },
  hosting: { icon: ServerStackIcon, examples: 'Kaderfinder, Umzi, Vaktija' },
  seo: { icon: MagnifyingGlassIcon, examples: null },
}

const servicesLists = {
  en: {
    webapps: {
      title: 'Web applications',
      description: 'Custom web apps, admin panels and SaaS products built with Laravel and Vue.js.',
      checklist: [
        'Laravel backend and APIs',
        'Admin panels',
        'Auth and user roles',
        'SaaS and multi-tenant setups',
      ],
    },
    websites: {
      title: 'Websites',
      description: 'Fast, responsive websites: landing pages, business sites and portfolios.',
      checklist: ['Landing pages', 'Business websites', 'Multilingual sites', 'CMS integration'],
    },
    mobile: {
      title: 'Mobile apps',
      description: 'Cross-platform apps for iOS and Android from a single codebase.',
      checklist: ['Flutter apps', 'Prototypes and MVPs', 'API integration', 'App store release'],
    },
    design: {
      title: 'Design',
      description: 'UI/UX design and prototypes that turn ideas into clear, usable interfaces.',
      checklist: [
        'UI/UX design',
        'Wireframes and prototypes',
        'Design systems',
        'Responsive layouts',
      ],
    },
    hosting: {
      title: 'Hosting and maintenance',
      description:
        'Servers, deployments and ongoing care, so your app stays fast, secure and online.',
      checklist: [
        'Server setup (Hetzner, Docker)',
        'Automatic deployments',
        'Updates and backups',
        'Monitoring and fixes',
      ],
    },
    seo: {
      title: 'SEO optimization',
      description: 'Technical SEO and performance tuning to help your site get found.',
      checklist: [
        'Technical SEO audit',
        'Structured data',
        'Core Web Vitals',
        'Search Console setup',
      ],
    },
  },
  bs: {
    webapps: {
      title: 'Web aplikacije',
      description:
        'Prilagođene web aplikacije, admin paneli i SaaS proizvodi u Laravelu i Vue.js-u.',
      checklist: [
        'Laravel backend i API-ji',
        'Admin paneli',
        'Prijava i korisničke uloge',
        'SaaS i multi-tenant sistemi',
      ],
    },
    websites: {
      title: 'Web stranice',
      description: 'Brze, responzivne web stranice: landing stranice, biznis sajtovi i portfoliji.',
      checklist: [
        'Landing stranice',
        'Biznis web stranice',
        'Višejezične stranice',
        'CMS integracija',
      ],
    },
    mobile: {
      title: 'Mobilne aplikacije',
      description: 'Aplikacije za iOS i Android iz jednog koda.',
      checklist: [
        'Flutter aplikacije',
        'Prototipi i MVP',
        'Povezivanje s API-jem',
        'Objava u app storeovima',
      ],
    },
    design: {
      title: 'Dizajn',
      description:
        'UI/UX dizajn i prototipi koji ideje pretvaraju u jasne, upotrebljive interfejse.',
      checklist: ['UI/UX dizajn', 'Wireframe i prototipi', 'Design sistemi', 'Responzivni layout'],
    },
    hosting: {
      title: 'Hosting i održavanje',
      description:
        'Serveri, deploy i redovno održavanje, da aplikacija ostane brza, sigurna i dostupna.',
      checklist: [
        'Postavljanje servera (Hetzner, Docker)',
        'Automatski deploy',
        'Ažuriranja i backup',
        'Nadzor i popravke',
      ],
    },
    seo: {
      title: 'SEO optimizacija',
      description: 'Tehnički SEO i optimizacija brzine, da te lakše pronađu na pretragama.',
      checklist: [
        'Tehnički SEO audit',
        'Strukturirani podaci',
        'Core Web Vitals',
        'Search Console podešavanje',
      ],
    },
  },
  de: {
    webapps: {
      title: 'Webanwendungen',
      description:
        'Individuelle Webanwendungen, Admin-Panels und SaaS-Produkte mit Laravel und Vue.js.',
      checklist: [
        'Laravel-Backend und APIs',
        'Admin-Panels',
        'Login und Benutzerrollen',
        'SaaS und Multi-Tenant',
      ],
    },
    websites: {
      title: 'Websites',
      description:
        'Schnelle, responsive Websites: Landingpages, Unternehmensseiten und Portfolios.',
      checklist: [
        'Landingpages',
        'Unternehmenswebsites',
        'Mehrsprachige Seiten',
        'CMS-Integration',
      ],
    },
    mobile: {
      title: 'Mobile Apps',
      description: 'Apps für iOS und Android aus einer gemeinsamen Codebasis.',
      checklist: [
        'Flutter-Apps',
        'Prototypen und MVPs',
        'API-Anbindung',
        'Veröffentlichung in App Stores',
      ],
    },
    design: {
      title: 'Design',
      description:
        'UI/UX-Design und Prototypen, die Ideen in klare, nutzbare Oberflächen verwandeln.',
      checklist: [
        'UI/UX-Design',
        'Wireframes und Prototypen',
        'Design-Systeme',
        'Responsive Layouts',
      ],
    },
    hosting: {
      title: 'Hosting und Wartung',
      description:
        'Server, Deployments und laufende Betreuung, damit deine App schnell, sicher und online bleibt.',
      checklist: [
        'Server-Setup (Hetzner, Docker)',
        'Automatische Deployments',
        'Updates und Backups',
        'Monitoring und Fixes',
      ],
    },
    seo: {
      title: 'SEO-Optimierung',
      description: 'Technisches SEO und Performance-Optimierung für bessere Auffindbarkeit.',
      checklist: [
        'Technisches SEO-Audit',
        'Strukturierte Daten',
        'Core Web Vitals',
        'Search-Console-Setup',
      ],
    },
  },
}

const servicesData = computed(() => {
  const list = servicesLists[locale.value] ?? servicesLists.en
  return Object.entries(meta).map(([key, m]) => ({ key, ...m, ...list[key] }))
})
</script>
