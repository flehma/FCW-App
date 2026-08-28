<template>
    <div class="p-4 max-w-2xl mx-auto">
        <h2 class="text-lg font-bold mt-2 mb-4">Strafen begleichen</h2>

        <div v-if="monate.length === 0" class="text-slate-500 text-center mt-8">
            Aktuell keine offenen oder erfassten Monats-Strafen.
        </div>

        <div v-for="gruppe in monatsGruppen" :key="gruppe.monat" class="mb-4">
            <button
                @click="toggleOpen(gruppe.monat)"
                class="w-full flex items-center justify-between bg-slate-100 rounded-xl px-4 py-3 shadow-sm"
            >
                <span class="font-semibold text-slate-800">{{ monatsLabel(gruppe.monat) }}</span>
                <div class="flex items-center gap-3">
                    <span
                        v-if="gruppe.offenGesamt > 0"
                        class="text-sm font-semibold text-red-500"
                    >
                        {{ gruppe.offenGesamt }}€ offen
                    </span>
                    <span v-else class="text-sm font-semibold text-green-600">
                        alles bezahlt
                    </span>
                    <span class="text-slate-400">{{ isOpen(gruppe.monat) ? '▲' : '▼' }}</span>
                </div>
            </button>

            <div v-if="isOpen(gruppe.monat)" class="mt-2 space-y-2">
                <div
                    v-for="eintrag in gruppe.spieler"
                    :key="eintrag.spielerId"
                    class="flex items-center justify-between bg-white rounded-lg p-3 shadow-sm"
                >
                    <div>
                        <div class="font-medium">{{ eintrag.name }}</div>
                        <div class="text-sm text-slate-500">{{ eintrag.geld }}€</div>
                    </div>
                    <button
                        :class="eintrag.bezahlt
                            ? 'bg-green-500 hover:bg-green-600 text-white'
                            : 'bg-gray-200 hover:bg-gray-300 text-gray-700'"
                        class="px-4 py-1 rounded-full text-sm font-semibold transition"
                        @click="toggle(eintrag)"
                    >
                        {{ eintrag.bezahlt ? '✓ Bezahlt' : 'Offen' }}
                    </button>
                </div>
            </div>
        </div>

        <div class="flex mt-6 flex-col items-center">
            <RouterLink to="/strafen">
                <button class="inline-flex items-center border border-blue-300 px-3 py-1.5 rounded-md text-blue-500 hover:bg-blue-50">Zurück</button>
            </RouterLink>
        </div>
    </div>
</template>

<script setup lang="ts">
const monate = ref<any[]>([]);
const openSet = ref<Set<string>>(new Set());

const MONATSNAMEN = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
];

function monatsLabel(monat: string) {
    const [jahr, monatNr] = monat.split('-');
    return `${MONATSNAMEN[Number(monatNr) - 1]} ${jahr}`;
}

// Eindeutige Monate (neuester zuerst), jeweils mit den zugehörigen Spielern
const monatsGruppen = computed(() => {
    const monateSorted = [...new Set(monate.value.map((e) => e.monat))].sort().reverse();
    return monateSorted.map((monat) => {
        const spieler = monate.value
            .filter((e) => e.monat === monat)
            .sort((a, b) => a.name.localeCompare(b.name, 'de', { sensitivity: 'base' }));
        const offenGesamt = spieler
            .filter((e) => !e.bezahlt)
            .reduce((sum, e) => sum + e.geld, 0);
        return { monat, spieler, offenGesamt };
    });
});

function isOpen(monat: string) {
    return openSet.value.has(monat);
}

function toggleOpen(monat: string) {
    if (openSet.value.has(monat)) {
        openSet.value.delete(monat);
    } else {
        openSet.value.add(monat);
    }
}

async function laden() {
    const res = await $fetch('/api/strafen-monate-show') as any;
    monate.value = res?.monate ?? [];

    // Neuesten Monat standardmäßig aufgeklappt anzeigen
    if (openSet.value.size === 0 && monatsGruppen.value.length > 0) {
        openSet.value.add(monatsGruppen.value[0].monat);
    }
}

async function toggle(eintrag: any) {
    await $fetch('/api/strafen-monat-toggle', {
        method: 'POST',
        body: {
            spielerId: eintrag.spielerId,
            monat: eintrag.monat,
            bezahlt: !eintrag.bezahlt,
        },
    });
    await laden();
}

onMounted(laden);
</script>
