<script setup lang="ts">
import { Cell } from "../toichika"
interface props {
    cell: Cell
    step: number
}

const props = defineProps<props>()

const getCssClass = (cell: Cell, step: number) => {
    return {
        "q": cell.isq,
        "bb": cell.bb,
        "br": cell.br,
        //"fill": step > 0 && step >= cell.step,
        //"tmp": step >= cell.substep && cell.step > step,
        //"highlight1": step == cell.step,
        //"highlight2": step == cell.pairstep,
        "highlight3": false

    }
}
</script>

<template>
    <td :class="getCssClass(cell, step)">
        {{ //step >= cell.step ? cell.text
        //: step >= cell.substep ? cell.roomText
        //: ''
        }}
    </td>
</template>