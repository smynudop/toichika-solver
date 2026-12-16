import { Solver } from "./toichika"
import { register } from "./proto"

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

register()
const solver = new Solver()

$(function () {

    $("#solve").click(function () {
        solver.analysis()
    })
    $("#clr").click(() => clr())
    $("#changeInput").click(() => solver.changeInput())
    $("#manual_menu").click(function () {
        $("#manual").toggle()
    })
})