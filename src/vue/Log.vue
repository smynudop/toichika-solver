<script setup lang="ts">
import { Log } from "../toichika"
interface props {
    log: Log
}
defineProps<props>()
</script>


<template>
    <div>
        <div v-for="l in log.logs">{{ l.msg }}</div>
    </div>
</template>