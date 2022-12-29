<script setup lang="ts">
import { Board } from "../toichika"
import Cell from "./Cell.vue"
interface props {
    board: Board
    step: number
}

const props = defineProps<props>()
</script>

<template>
    <table>
        <tr>
            <td></td>
            <td v-for="x in board.bx" :key="x" class="bb">{{ x - 1 }}</td>
        </tr>
        <tr v-for="y in board.by" :key="y">
            <td class="br">{{ y - 1 }}</td>
            <cell v-for="x in board.bx" :key="x" :cell="board.getcell(x - 1, y - 1)" :step="step">
            </cell>
        </tr>
    </table>
</template>