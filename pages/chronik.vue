<template>
  <div class="p-4 max-w-2xl mx-auto">
    <h1 class="text-2xl font-bold mb-6">📜 Chronik</h1>

    <!-- Filter -->
    <div class="bg-white rounded-xl shadow-sm p-4 mb-4 space-y-3">
      <div>
        <label for="spieler-filter" class="block text-sm font-medium text-gray-700 mb-1">Spieler</label>
        <select
          id="spieler-filter"
          v-model="spieler"
          class="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 bg-white"
        >
          <option value="">Alle Spieler</option>
          <option v-for="name in spielerListe" :key="name" :value="name">{{ name }}</option>
        </select>
      </div>

      <div>
        <span class="block text-sm font-medium text-gray-700 mb-1">Kategorie</span>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="k in kategorien"
            :key="k.wert"
            type="button"
            @click="typ = k.wert"
            :class="typ === k.wert
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-gray-700 border-gray-300'"
            class="px-3 py-1.5 rounded-full border text-sm font-medium"
          >
            {{ k.label }}
          </button>
        </div>
      </div>

      <div v-if="filterAktiv" class="flex items-center justify-between pt-1">
        <span class="text-sm text-gray-500">
          {{ eintraege.length }} {{ eintraege.length === 1 ? 'Eintrag' : 'Einträge' }}
        </span>
        <button type="button" @click="zuruecksetzen" class="text-sm text-blue-600 font-medium">
          Filter zurücksetzen
        </button>
      </div>
    </div>

    <div v-if="laedt" class="text-center text-gray-400 mt-20">Lädt …</div>

    <div v-else-if="eintraege.length === 0" class="text-center text-gray-400 mt-20">
      {{ filterAktiv ? 'Keine Einträge für diesen Filter.' : 'Noch keine Einträge vorhanden.' }}
    </div>

    <div v-else class="space-y-3">
      <div
        v-for="eintrag in eintraege"
        :key="eintrag.id"
        class="bg-white rounded-xl shadow-sm p-4 flex items-start space-x-4"
      >
        <!-- Icon -->
        <div
          :class="{
            'bg-red-100 text-red-500': eintrag.typ === 'strafe',
            'bg-yellow-100 text-yellow-500': eintrag.typ === 'bier',
            'bg-blue-100 text-blue-500': eintrag.typ === 'material',
          }"
          class="rounded-full p-2 text-xl flex-shrink-0"
        >
          {{ eintrag.typ === 'strafe' ? '💰' : eintrag.typ === 'bier' ? '🍺' : '🎒' }}
        </div>

        <!-- Inhalt -->
        <div class="flex-1">
          <button
            type="button"
            @click="spieler = eintrag.spieler_name"
            class="font-semibold text-gray-900 text-left hover:underline"
          >
            {{ eintrag.spieler_name }}
          </button>
          <p class="text-gray-600 text-sm">{{ eintrag.beschreibung }}</p>
          <p class="text-gray-400 text-xs mt-1">{{ formatDatum(eintrag.erstellt_am) }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const router = useRouter();

const kategorien = [
  { wert: '', label: 'Alle' },
  { wert: 'strafe', label: '💰 Strafen' },
  { wert: 'bier', label: '🍺 Bierkisten' },
  { wert: 'material', label: '🎒 Material' },
];

// Filter aus der URL übernehmen, damit gefilterte Ansichten teilbar sind
// (z.B. /chronik?spieler=Max&typ=strafe)
const spieler = ref(typeof route.query.spieler === 'string' ? route.query.spieler : '');
const typ = ref(typeof route.query.typ === 'string' ? route.query.typ : '');

const eintraege = ref<any[]>([]);
const spielerListe = ref<string[]>([]);
const laedt = ref(true);

const filterAktiv = computed(() => spieler.value !== '' || typ.value !== '');

async function laden() {
  laedt.value = true;
  try {
    eintraege.value = await $fetch('/api/feed-show', {
      query: {
        spieler: spieler.value || undefined,
        typ: typ.value || undefined,
      },
    }) as any[];
  } finally {
    laedt.value = false;
  }
}

function zuruecksetzen() {
  spieler.value = '';
  typ.value = '';
}

watch([spieler, typ], () => {
  router.replace({
    query: {
      ...(spieler.value ? { spieler: spieler.value } : {}),
      ...(typ.value ? { typ: typ.value } : {}),
    },
  });
  laden();
});

function formatDatum(datum: string) {
  return new Date(datum).toLocaleString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

onMounted(async () => {
  spielerListe.value = await $fetch('/api/feed-spieler') as string[];
  await laden();
});
</script>
