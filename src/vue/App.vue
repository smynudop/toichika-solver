<script setup lang="ts">
import { ref } from "vue"
import IO from "../io"
import { Board, Log } from "../toichika"
import BoardVue from "./Board.vue";
import LogVue from "./Log.vue";

const mode = ref<"url" | "border">("url")
const url = ref<string>("")
const border = ref<string>("")
const step = ref<number>(0)
const board = ref<Board | null>(null)
const log = ref<Log>(new Log())

const changeInput = () => {
    mode.value = mode.value == "url" ? "border" : "url"
}

const clear = () => {
    url.value = ""
    border.value = ""
}

const analysis = () => {
    if (mode.value == "url") {
        board.value = IO.decodeURL(url.value)
    } else {
        board.value = IO.decodeBorder(border.value)
    }
    log.value.clear()
    log.value.add("盤面の分析が完了しました。")
}


</script>


<template>
    <div>
        <input v-if="mode == 'url'" type="text" name="hogefugapiyo" id="url" v-model="url"
            placeholder="ぱずぷれやpuzz.linkのURLを入力" />
        <textarea v-if="mode == 'border'" id="border" placeholder="罫線の問題を入力" v-model="border"
            autocomplete="off"></textarea>
        <input type="button" value="クリア" @click="clear">
        <input type="button" value="変更" @click="changeInput"><br>
        <input type="button" value="解く！" id="solve" @click="analysis"><br>
        <template v-if="board != null">
            <board-vue :board="board" :step="step" />
        </template>
        <log-vue :log="log" v-model:step="step" />

        <textarea id="pzpr" style="display: none;"></textarea>
        <input type="button" value="ぱずぷれ形式でDLする" onclick="IO.download()">
    </div>
</template>