<script setup lang="ts">
import { EachLog, Log } from "../toichika"
interface props {
    log: Log
    step: number
}
interface Iemits {
    (e: "update:step", value: number): void
}
defineProps<props>()
const emits = defineEmits<Iemits>()

const selectLog = (l: EachLog) => {
    emits("update:step", l.step)
}
</script>


<template>
    <div>
        <div v-for="l in log.logs" @click="selectLog(l)">{{ l.msg }}</div>
    </div>
</template>