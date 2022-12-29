import Solver from "./toichika"
import $ from "jquery"

let solver: Solver

function clr() {
    $("#url").val("")
    $("#border").val("").focus()
}

function dispRoomno() {
    $("td").removeClass("fill tmp")
    $("td[id]").each(function (i, e) {
        let x = +$(this).attr("id")!.split("_")[1]
        let y = +$(this).attr("id")!.split("_")[2]
        let cell = solver.board.getcell(x, y)

        $(e).text(cell.roomno)
    })
}

$(function () {
    solver = new Solver()

    $("#solve").click(function () {
        solver.analysis()
    })
    $("#clr").click(() => clr())
    $("#changeInput").click(() => solver.changeInput())
    $("#manual_menu").click(function () {
        $("#manual").toggle()
    })
    $(window).keydown(function (e) {
        if (e.keyCode == 38) {
            var selected = $("div.highlight1")
            if (selected.length) {
                selected.prev().click()
            } else {
                $("#log div:first").click()
            }
            return false
        } else if (e.keyCode == 40) {
            var selected = $("div.highlight1")
            if (selected.length) {
                selected.next().click()
            } else {
                $("#log div:first").click()
            }
            return false
        }
    })
})