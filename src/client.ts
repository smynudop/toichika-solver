import { Solver } from "./toichika"
import $ from "jquery"


$(function () {
    $("#manual_menu").click(function () {
        $("#manual").toggle()
    })
})

import App from "./vue/App.vue"
import {createApp} from "vue"
createApp(App).mount("#app")